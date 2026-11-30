"""Run Inspect with one signed-in Codex controller and one outbound proxy."""

import argparse
import os
import subprocess
import sys
import time
from contextlib import ExitStack, contextmanager
from pathlib import Path
from uuid import uuid4

from workspace import HERE, docker, load_manifest


def remove(name):
    docker("rm", "-fv", name)


@contextmanager
def infrastructure(auth_volume):
    manifest = load_manifest()
    prefix = "anta-benchmark-" + uuid4().hex
    volume, controller, proxy = (
        f"{prefix}-{role}" for role in ("egress", "codex", "proxy")
    )
    mount = f"type=volume,src={volume},dst=/egress"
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
            manifest["controller_image"],
            "python",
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
            "--mount",
            f"type=volume,src={auth_volume},dst=/home/agent/.codex",
            manifest["controller_image"],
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
    parser.add_argument("--auth-volume", default="anta-benchmark-codex-auth")
    parser.add_argument("action", choices=["login", "eval"])
    args, remaining = parser.parse_known_args()
    with infrastructure(args.auth_volume) as controller:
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
        status = docker("exec", controller, "codex", "login", "status", check=False)
        if (
            status.returncode
            or "Logged in using ChatGPT" not in status.stdout + status.stderr
        ):
            raise SystemExit("Run uv run python run.py login first.")
        subprocess.run(
            [str(Path(sys.executable).with_name("inspect")), "eval", *remaining],
            cwd=HERE,
            env={**os.environ, "ANTA_CONTROLLER": controller},
            check=True,
        )


if __name__ == "__main__":
    main()
