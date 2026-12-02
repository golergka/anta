"""Run Inspect with one signed-in Codex controller and one outbound proxy."""

import argparse
import hashlib
import json
import os
import subprocess
import sys
import time
from contextlib import ExitStack, contextmanager
from pathlib import Path
from uuid import uuid4

from coloph_agent_runtime import CodexSessionExpiredError, CodexSubscriptionAuth
from dotenv import dotenv_values, load_dotenv
from huggingface_hub import HfApi, get_token
from inspect_ai.log import read_eval_log

from checkout_package import copy_checkout_package
from publish import publish
from workspace import BUILD, HERE, docker, load_manifest, load_runtime

DEFAULT_AUTH_VOLUME = "anta-benchmark-codex-auth"
DEFAULT_AGENT_MODEL = "gpt-5.6-luna"


def remove(name):
    docker("rm", "-fv", name)


def host_auth():
    config = HERE / ".env.codex"
    configured_home = dotenv_values(config).get("CODEX_HOME")
    if config.exists() and not configured_home:
        raise SystemExit(f"Set CODEX_HOME in {config}.")
    try:
        local = (
            CodexSubscriptionAuth.from_local(codex_home=Path(configured_home).expanduser())
            if configured_home else CodexSubscriptionAuth.from_local()
        )
        return local.controller_snapshot(min_valid_seconds=300)
    except CodexSessionExpiredError as error:
        raise SystemExit(str(error)) from error
    except (FileNotFoundError, ValueError) as error:
        if configured_home:
            raise SystemExit(f"Sign in to Codex with ChatGPT in the runner’s CODEX_HOME ({configured_home}).") from error
        return None


def install_host_auth(controller, auth):
    auth.install([
        "docker", "exec", "-i", controller, "sh", "-c",
        'umask 077; cat > "$CODEX_HOME/auth.json"',
    ])


def runner_revision():
    root = HERE.parents[2]
    return {
        "runner_commit": subprocess.check_output(
            ["git", "rev-parse", "HEAD"], cwd=root, text=True,
        ).strip(),
        "runner_dirty_checkout": bool(subprocess.check_output(
            ["git", "status", "--porcelain"], cwd=root, text=True,
        )),
    }


def require_checkout_package(manifest):
    changed = subprocess.run(
        [
            "git", "diff", "--quiet", manifest["anta_commit"], "--", ".",
            ":(exclude)benchmarks", ":(exclude).worktreeinclude",
        ],
        cwd=HERE.parents[2],
        check=False,
    )
    if manifest.get("dirty_checkout") or changed.returncode:
        raise SystemExit("The benchmark package differs from the active checkout. Start a new evaluation from a clean checkout.")


@contextmanager
def install_network(manifest):
    name = "anta-install-" + uuid4().hex
    artifact = BUILD / manifest["anta_artifact"]
    if not (artifact / "starter" / ".anta.tgz").is_file():
        raise RuntimeError("The checkout package is missing before starting the install registry.")
    with ExitStack() as cleanup:
        docker("volume", "create", name)
        cleanup.callback(docker, "volume", "rm", name)
        docker(
            "run", "-d", "--name", name, "--pull=never", "--init",
            "--cap-drop=ALL", "--security-opt=no-new-privileges", "--read-only",
            "--mount", f"type=volume,src={name},dst=/egress",
            "--mount", f"type=bind,src={artifact},dst=/package,readonly",
            "--entrypoint", "python", manifest["runtime_image"], "/opt/install_registry.py", "/package",
        )
        cleanup.callback(remove, name)
        deadline = time.monotonic() + 10
        while time.monotonic() < deadline:
            ready = docker("exec", name, "test", "-S", "/egress/registry.sock", check=False)
            if ready.returncode == 0:
                break
            time.sleep(0.1)
        else:
            raise RuntimeError(f"The install registry did not start: {docker('logs', name).stdout}")
        yield name


@contextmanager
def infrastructure(auth_volume, manifest):
    prefix = "anta-benchmark-" + uuid4().hex
    volume, controller, proxy = (
        f"{prefix}-{role}" for role in ("egress", "codex", "proxy")
    )
    mount = f"type=volume,src={volume},dst=/egress"
    auth_mount = (
        ["--mount", f"type=volume,src={auth_volume},dst=/home/agent/.codex"]
        if auth_volume else []
    )
    with ExitStack() as cleanup:
        docker("volume", "create", volume)
        cleanup.callback(docker, "volume", "rm", volume)
        docker(
            "run",
            "-d",
            "--name",
            proxy,
            "--pull=never",
            "--init",
            "--cap-drop=ALL",
            "--security-opt=no-new-privileges",
            "--read-only",
            "--mount",
            mount,
            "--entrypoint",
            "python",
            manifest["runtime_image"],
            "/opt/proxy.py",
        )
        cleanup.callback(remove, proxy)
        docker(
            "run",
            "-d",
            "--name",
            controller,
            "--pull=never",
            "--init",
            "--cap-drop=ALL",
            "--security-opt=no-new-privileges",
            "--network=none",
            "--env",
            "HTTPS_PROXY=http://127.0.0.1:3128",
            "--env",
            "HTTP_PROXY=http://127.0.0.1:3128",
            "--env",
            "NO_PROXY=127.0.0.1,localhost",
            "--env",
            "CODEX_EXEC_SERVER_URL=none",
            "--mount",
            mount + ",readonly",
            *auth_mount,
            manifest["runtime_image"],
            "proxy",
        )
        cleanup.callback(remove, controller)
        deadline = time.monotonic() + 10
        while time.monotonic() < deadline:
            ready = docker(
                "exec",
                controller,
                "python",
                "-c",
                "import socket; s=socket.socket(socket.AF_UNIX); s.connect('/egress/proxy.sock'); s.close()",
                timeout=3,
                check=False,
            )
            if ready.returncode == 0:
                break
            time.sleep(0.1)
        else:
            raise RuntimeError("The ChatGPT proxy did not start")
        yield controller


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--auth-volume", help="Use device login from this Docker volume")
    parser.add_argument("--name", help="Human-readable evaluation name")
    parser.add_argument("--no-publish", action="store_true", help="Keep the run local")
    parser.add_argument("--log-dir", type=Path, help="Parent directory for evaluation logs")
    parser.add_argument("--tags", help="Additional comma-separated Inspect tags")
    parser.add_argument("--agent-model", help="Codex model (default: gpt-5.6-luna)")
    parser.add_argument("--model", help=argparse.SUPPRESS)
    parser.add_argument("-T", "--task-arg", action="append", default=[])
    parser.add_argument("action", choices=["login", "eval", "retry"])
    args, remaining = parser.parse_known_args()
    api = None
    if args.action == "eval":
        name = (args.name or "").strip()
        if not name or "," in name or "\n" in name or "\r" in name:
            parser.error("Give this run a non-empty --name without commas or line breaks.")
        legacy_models = [item.partition("=")[2] for item in args.task_arg if item.startswith("agent_model=")]
        if len(legacy_models) > 1 or (legacy_models and args.agent_model and legacy_models[0] != args.agent_model):
            parser.error("Supply one consistent Codex model.")
        agent_model = (args.agent_model or (legacy_models[0] if legacy_models else DEFAULT_AGENT_MODEL)).strip()
        if not agent_model or any(char in agent_model for char in ",/ \t\r\n"):
            parser.error("Give --agent-model one Codex model name.")
        if args.model and args.model not in ("mockllm/model", f"codex/{agent_model}"):
            parser.error("Use --agent-model to select the Codex model.")
        task_args = [item for item in args.task_arg if not item.startswith("agent_model=")]
        for item in [*task_args, f"agent_model={agent_model}"]:
            remaining.extend(["-T", item])
        remaining.extend(["--model", f"codex/{agent_model}"])
        log_parent = (args.log_dir or HERE / "logs").resolve()
        log_dir = log_parent / f"run-{uuid4().hex}"
        tags = ",".join(filter(None, [name, args.tags]))
        remaining += ["--tags", tags, "--metadata", f"run_name={name}"]
        onboarding = "cohort=onboarding" in args.task_arg
        inspect_action = "eval"
    elif args.action == "retry":
        if not remaining or not remaining[0].endswith(".eval"):
            parser.error("Pass the original .eval log immediately after retry.")
        original = Path(remaining[0]).resolve()
        if not original.is_file():
            parser.error(f"No evaluation log at {original}.")
        header = read_eval_log(str(original), header_only=True)
        remaining[0] = str(original)
        onboarding = (header.eval.task_args or {}).get("cohort") == "onboarding"
        log_dir = (args.log_dir or original.parent).resolve()
        inspect_action = "eval-retry"

    if args.action == "login":
        manifest = load_runtime()
    else:
        if args.action == "eval":
            copy_checkout_package()
        manifest = load_manifest()
        require_checkout_package(manifest)
        revision = runner_revision()
        identity = hashlib.sha256(json.dumps([manifest, revision], sort_keys=True).encode()).hexdigest()
        if args.action == "retry":
            if revision["runner_dirty_checkout"] or identity != (header.eval.metadata or {}).get("benchmark_environment"):
                parser.error("Retry requires the original clean runner revision, Anta package, and runtime image.")
        else:
            remaining += ["--metadata", f"benchmark_environment={identity}"]
        if not args.no_publish:
            load_dotenv(HERE / ".env")
            space_id = os.getenv("ANTA_HF_SPACE")
            token = get_token()
            if not space_id or not token:
                parser.error("Set ANTA_HF_SPACE and HF_TOKEN, or use --no-publish for a local run.")
            api = HfApi(token=token)
            space = api.space_info(space_id)
            if space.sdk != "static" or not space.host or space.private:
                parser.error(f"Use a public Hugging Face Static HTML Space for {space_id}.")
        log_dir.mkdir(parents=True, exist_ok=args.action == "retry")
        previous_logs = set(log_dir.iterdir())
        remaining += ["--log-dir", str(log_dir)]

    auth = host_auth() if args.action != "login" and args.auth_volume is None else None
    auth_volume = None if auth else args.auth_volume or DEFAULT_AUTH_VOLUME
    with ExitStack() as cleanup:
        controller = cleanup.enter_context(infrastructure(auth_volume, manifest))
        if args.action == "login":
            subprocess.run(
                [
                    "docker",
                    "exec",
                    "-i",
                    controller,
                    "flock",
                    "-n",
                    "/home/agent/.codex/benchmark.lock",
                    "codex",
                    "login",
                    "--device-auth",
                ],
                check=True,
            )
            return
        if auth:
            install_host_auth(controller, auth)
            del auth
        status = docker("exec", controller, "codex", "login", "status", check=False)
        if (
            status.returncode
            or "Logged in using ChatGPT" not in status.stdout + status.stderr
        ):
            raise SystemExit("Sign in to the host Codex CLI or run uv run python run.py login.")
        eval_env = {
            **os.environ,
            "ANTA_CONTROLLER": controller,
            "ANTA_BENCHMARK_MANIFEST": json.dumps(manifest),
            "ANTA_BENCHMARK_RUNNER": json.dumps(revision),
        }
        if onboarding:
            eval_env["ANTA_INSTALL_NETWORK"] = cleanup.enter_context(install_network(manifest))
        else:
            eval_env.pop("ANTA_INSTALL_NETWORK", None)
        eval_env.pop("HF_TOKEN", None)
        subprocess.run(
            [sys.executable, str(HERE / "inspect_codex.py"), inspect_action, *remaining],
            cwd=HERE,
            env=eval_env,
            check=True,
        )
    if api:
        logs = sorted(set(log_dir.glob("*.eval")) | set(log_dir.glob("*.json")))
        logs = [log for log in logs if log not in previous_logs]
        if not logs:
            raise SystemExit(f"Inspect produced no logs in {log_dir}.")
        for log in logs:
            try:
                print(publish(log, api, space_id), flush=True)
            except Exception as error:
                raise SystemExit(f"Publishing failed: {error}\nRetry with: python publish.py {log}") from error


if __name__ == "__main__":
    main()
