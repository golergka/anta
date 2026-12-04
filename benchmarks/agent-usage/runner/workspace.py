"""Give each Inspect sample a fresh Docker executor."""

import atexit
import asyncio
import json
import os
import re
import subprocess
import tarfile
import time
from contextlib import asynccontextmanager, contextmanager
from functools import partial
from pathlib import Path
from tempfile import TemporaryFile
from uuid import uuid4

from coloph_agent_inspect.codex import codex_solver
from coloph_agent_runtime import CodexRunOptions
from inspect_ai.log import transcript
from inspect_ai.solver import solver

from app_server import SHARED_INSTRUCTIONS, capture_session, start_app_server
from documentation_exposure import documentation_exposure, exposure_summary, targets_for
from sample_attribution import setup_mode

HERE = Path(__file__).resolve().parent
BUILD = HERE / ".build"
RUNTIME_MANIFEST = BUILD / "runtime.json"
WORKSPACE = Path("/workspace")
shared_server = None

SET_PROJECT_NAME = r"""
import json
import re
import sys
from html import escape
from pathlib import Path

name, title = sys.argv[1:3]
for filename in ("package.json", "package-lock.json"):
    path = Path(filename)
    manifest = json.loads(path.read_text(encoding="utf-8"))
    manifest["name"] = name
    if filename == "package-lock.json":
        manifest["packages"][""]["name"] = name
    path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

index = Path("index.html")
page, replacements = re.subn(
    r"<title>[^<]*</title>", lambda _: f"<title>{escape(title)}</title>",
    index.read_text(encoding="utf-8"), count=1,
)
if not replacements:
    raise ValueError("The starter index.html has no title")
index.write_text(page, encoding="utf-8")
"""

PRECONFIGURE_ANTA = """
from pathlib import Path

entry = Path("src/main.tsx")
source = entry.read_text(encoding="utf-8")
entry.write_text(
    "import '@antadesign/anta/bundle.css'\\nimport '@antadesign/anta/bundle'\\n\\n" + source,
    encoding="utf-8",
)
"""

def configure_anta(worker, mode):
    if mode == "preconfigured":
        docker("exec", worker, "python", "-c", PRECONFIGURE_ANTA)


def docker(*args, timeout=40, capture=True, check=True):
    return subprocess.run(
        ["docker", *args],
        timeout=timeout,
        capture_output=capture,
        text=True,
        check=check,
    )


def load_runtime():
    if RUNTIME_MANIFEST.is_file():
        runtime = json.loads(RUNTIME_MANIFEST.read_text())
        if "runtime_image" in runtime:
            return runtime
    raise RuntimeError("Run uv run python build_runtime.py to build the shared benchmark image")


def load_manifest():
    prepared = BUILD / "package.json"
    if not prepared.is_file():
        raise RuntimeError("Start an evaluation through run.py to copy the checkout package")
    return {**json.loads(prepared.read_text()), **load_runtime()}


@contextmanager
def sample_workspace(manifest, *, install_network=None):
    worker = "anta-worker-" + uuid4().hex
    artifact = BUILD / manifest["anta_artifact"]
    if not (artifact / "starter" / ".anta.tgz").is_file():
        raise RuntimeError("The checkout package is missing. Start a new evaluation through run.py.")
    if install_network:
        proxy = "http://127.0.0.1:3128"
        mounts = [
            "--cap-add=CHOWN", "--cap-add=DAC_OVERRIDE",
            "--mount", f"type=volume,src={install_network},dst=/egress,readonly",
            "--env", f"HTTPS_PROXY={proxy}", "--env", f"https_proxy={proxy}",
            "--env", f"HTTP_PROXY={proxy}", "--env", f"http_proxy={proxy}",
            "--env", "NO_PROXY=127.0.0.1,localhost", "--env", "no_proxy=127.0.0.1,localhost",
            "--env", "NPM_CONFIG_REGISTRY=http://127.0.0.1:4873",
            "--env", "NPM_CONFIG_AUDIT=false",
        ]
    else:
        mounts = [
            "--mount", f"type=bind,src={artifact / 'package'},dst=/workspace/node_modules/@antadesign/anta,readonly",
            "--mount", f"type=bind,src={artifact / 'source'},dst=/opt/anta-source,readonly",
            "--mount", f"type=bind,src={artifact / 'starter'},dst=/opt/anta-starter,readonly",
        ]
    try:
        docker(
            "run",
            "-d",
            "--name",
            worker,
            "--pull=never",
            "--init",
            "--cap-drop=ALL",
            "--security-opt=no-new-privileges",
            "--cpus=2",
            "--memory=2g",
            "--memory-swap=2g",
            "--pids-limit=256",
            "--network=none",
            *mounts,
            manifest["runtime_image"],
            *(["online"] if install_network else []),
        )
        deadline = time.monotonic() + 15
        while time.monotonic() < deadline:
            if (
                docker(
                    "exec",
                    worker,
                    "python",
                    "/opt/bridge.py",
                    "ready",
                    timeout=4,
                    check=False,
                ).returncode
                == 0
            ):
                break
            time.sleep(0.1)
        else:
            raise RuntimeError(f"Worker did not start: {docker('logs', worker).stderr}")
        if install_network:
            docker("exec", "--user", "root", worker, "sh", "-ec",
                   "rmdir node_modules/@antadesign/anta /opt/anta-source && chmod -R u+w node_modules && chown -R agent:agent node_modules")
        else:
            docker(
                "exec", worker, "sh", "-ec",
                "cp /opt/anta-starter/package*.json . && ln -s /opt/anta-starter/.anta.tgz .anta.tgz",
            )
        yield worker
    finally:
        result = docker("rm", "-fv", worker, check=False)
        if result.returncode and "No such container" not in result.stderr:
            result.check_returncode()


async def copy_stream(source, destination):
    try:
        while data := await source.read(65536):
            destination.write(data)
            await destination.drain()
    except (BrokenPipeError, ConnectionResetError):
        pass
    finally:
        destination.close()


@asynccontextmanager
async def exec_stream(container, mode):
    process = await asyncio.create_subprocess_exec(
        "docker",
        "exec",
        "-i",
        container,
        "python",
        "/opt/bridge.py",
        mode,
        stdin=asyncio.subprocess.PIPE,
        stdout=asyncio.subprocess.PIPE,
    )
    try:
        yield process
    finally:
        process.stdin.close()
        try:
            await asyncio.wait_for(process.wait(), timeout=2)
        except TimeoutError:
            process.kill()
            await process.wait()


@asynccontextmanager
async def executor_connection(controller, worker):
    async with (
        exec_stream(controller, "listen") as listener,
        exec_stream(worker, "forward") as executor,
    ):
        line = await asyncio.wait_for(listener.stdout.readline(), timeout=10)
        if not line.strip().isdigit():
            raise RuntimeError("Executor bridge did not start")
        pumps = [
            asyncio.create_task(copy_stream(executor.stdout, listener.stdin)),
            asyncio.create_task(copy_stream(listener.stdout, executor.stdin)),
        ]
        try:
            yield f"ws://127.0.0.1:{int(line)}"
        finally:
            for pump in pumps:
                pump.cancel()
            await asyncio.gather(*pumps, return_exceptions=True)


def overlay_workspace(worker, directory, *, app_files=False):
    """Install app source and optional project names as the worker user."""
    source = directory / "src"
    if source.is_symlink():
        raise ValueError("Fixture source must be a directory inside the fixture")
    project_path = directory / "project.json"
    project = None
    if project_path.is_symlink():
        raise ValueError(f"Project metadata must be a file inside the starter: {project_path}")
    if project_path.exists():
        project = json.loads(project_path.read_text(encoding="utf-8"))
        name = project.get("name") if isinstance(project, dict) else None
        title = project.get("title") if isinstance(project, dict) else None
        if not isinstance(name, str) or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name):
            raise ValueError(f"Expected a lowercase package name in {project_path}")
        if not isinstance(title, str) or not title.strip():
            raise ValueError(f"Expected a browser title in {project_path}")
    files = sorted(source.rglob("*"))
    if app_files:
        app = directory / "app"
        if app.is_symlink():
            raise ValueError(f"App source must be inside the starter: {app}")
        if app.is_dir() and (directory / "package.json").is_file():
            docker("exec", worker, "rm", "-rf", "src", "tsconfig.json", "index.html", "vite.config.mjs")
        files += sorted(app.rglob("*"))
        files += [directory / name for name in (
            "index.html", "package.json", "package-lock.json", "tsconfig.json", "vite.config.mjs",
        ) if (directory / name).exists()]
    if not files and project is None:
        return
    with TemporaryFile() as stream:
        with tarfile.open(fileobj=stream, mode="w") as archive:
            for path in files:
                relative = path.relative_to(directory)
                if path.is_symlink() or any(part.startswith(".") or part == "node_modules" for part in relative.parts):
                    raise ValueError(f"Unexpected file in sample source: {relative}")
                if path.is_file():
                    if path.suffix not in {".ts", ".tsx", ".js", ".jsx", ".css"} and not (
                        app_files and relative.parent == Path(".") and path.suffix in {".html", ".json", ".mjs"}
                    ):
                        raise ValueError(f"Unexpected file in sample source: {relative}")
                    archive.add(path, arcname=str(relative), recursive=False)
        stream.seek(0)
        subprocess.run(
            ["docker", "exec", "-i", worker, "tar", "--no-same-owner", "-xf", "-", "-C", str(WORKSPACE)],
            stdin=stream,
            timeout=30,
            check=True,
        )
    if project is not None:
        docker("exec", worker, "python", "-c", SET_PROJECT_NAME, name, title)


@solver
def isolated_codex(
    agent_model, verify, timeout=180, *, effort=None, starters=None, onboarding=False,
    developer_instructions=SHARED_INSTRUCTIONS,
):
    async def solve(state, generate):
        global shared_server
        controller = os.getenv("ANTA_CONTROLLER")
        if not controller:
            raise RuntimeError("Run Inspect through uv run python run.py eval")
        manifest = json.loads(os.environ["ANTA_BENCHMARK_MANIFEST"])
        if shared_server is None:
            shared_server = start_app_server(controller)
            atexit.register(shared_server.close)
        network = os.getenv("ANTA_INSTALL_NETWORK") if onboarding else None
        if onboarding and not network:
            raise RuntimeError("Start the onboarding cohort through run.py")
        mode = setup_mode(state.sample_id)
        with sample_workspace(manifest, install_network=network) as worker:
            if starters is not None and (starter := starters.get(state.sample_id)) is not None:
                await asyncio.to_thread(overlay_workspace, worker, starter, app_files=onboarding)
                if onboarding and (starter / "package.json").is_file():
                    await asyncio.to_thread(
                        docker, "exec", worker, "npm", "ci", "--no-audit", "--no-fund", timeout=180,
                    )
            await asyncio.to_thread(configure_anta, worker, mode)
            from grading import capture_source
            baseline = await asyncio.to_thread(
                capture_source, worker, include_lockfile=state.sample_id == "onboarding-install-ci",
            )
            state.metadata.update(manifest)
            state.metadata.update(json.loads(os.environ["ANTA_BENCHMARK_RUNNER"]))
            state.metadata.update(
                inference="chatgpt", worker=worker, controller=controller,
                developer_instructions=developer_instructions,
                package_setup="registry" if onboarding else "preinstalled",
                anta_setup=mode,
            )
            async with executor_connection(controller, worker) as url:
                client = shared_server.client(worker, url, developer_instructions=developer_instructions)
                run = codex_solver(
                    cwd=WORKSPACE,
                    records=HERE / "agent-runs",
                    client=client,
                    session_capture=partial(capture_session, controller, shared_server),
                    options=CodexRunOptions(
                        model=agent_model,
                        effort=effort,
                        timeout_seconds=timeout,
                        sandbox="danger-full-access",
                        ephemeral=False,
                        capture_events=False,
                    ),
                )
                state = await run(state, generate)
            trace = transcript()
            exposure = documentation_exposure(
                BUILD / manifest["anta_artifact"] / "package",
                manifest.get("anta_package_tree_sha256"),
                trace.events,
                targets_for(state.sample_id),
            )
            state.metadata["documentation_exposure"] = exposure
            trace.info(exposure_summary(exposure), source="Anta documentation exposure")
            state.metadata["verification"] = await asyncio.to_thread(
                verify, worker, state.sample_id, state.input if isinstance(state.input, str) else None, baseline,
                context_level=state.metadata.get("context_level", 0),
            )
        return state

    return solve
