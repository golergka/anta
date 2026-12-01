"""Run Inspect with one signed-in Codex controller and one outbound proxy."""

import argparse
import json
import os
import subprocess
import sys
import time
from contextlib import ExitStack, contextmanager
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from workspace import HERE, docker, load_manifest, load_runtime

DEFAULT_AUTH_VOLUME = "anta-benchmark-codex-auth"


def remove(name):
    docker("rm", "-fv", name)


def host_auth():
    home = Path(os.environ.get("CODEX_HOME", Path.home() / ".codex"))
    try:
        auth = json.loads((home / "auth.json").read_text())
    except FileNotFoundError:
        return None
    if auth.get("auth_mode") != "chatgpt" or not auth.get("tokens"):
        return None
    source = auth["tokens"]
    fields = ("access_token", "id_token", "account_id")
    if not all(source.get(field) for field in fields):
        return None
    # The controller gets a short-lived session. The host owns token refresh.
    return {
        "auth_mode": "chatgpt",
        "tokens": {**{field: source[field] for field in fields}, "refresh_token": ""},
        "last_refresh": datetime.now(timezone.utc).isoformat(),
    }


def install_host_auth(controller, auth):
    subprocess.run(
        [
            "docker", "exec", "-i", controller, "sh", "-c",
            'umask 077; cat > "$CODEX_HOME/auth.json"',
        ],
        input=json.dumps(auth),
        text=True,
        stdout=subprocess.DEVNULL,
        check=True,
    )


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
    parser.add_argument("action", choices=["login", "eval"])
    args, remaining = parser.parse_known_args()
    auth = host_auth() if args.action == "eval" and args.auth_volume is None else None
    auth_volume = None if auth else args.auth_volume or DEFAULT_AUTH_VOLUME
    manifest = load_manifest() if args.action == "eval" else load_runtime()
    with infrastructure(auth_volume, manifest) as controller:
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
        subprocess.run(
            [str(Path(sys.executable).with_name("inspect")), "eval", *remaining],
            cwd=HERE,
            env={
                **os.environ,
                "ANTA_CONTROLLER": controller,
                "ANTA_BENCHMARK_MANIFEST": json.dumps(manifest),
            },
            check=True,
        )


if __name__ == "__main__":
    main()
