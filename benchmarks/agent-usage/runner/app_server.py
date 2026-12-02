"""Launch the benchmark's trusted Codex controller."""

import json
import subprocess

from coloph_agent_runtime import CodexAppServer

SHARED_INSTRUCTIONS = "Use anta.design."


def start_app_server(controller):
    return CodexAppServer([
        "docker", "exec", "-i", controller,
        "flock", "-n", "/home/agent/.codex/benchmark.lock",
        "codex", "app-server", "--listen", "stdio://",
        "-c", 'web_search="disabled"', "-c", "orchestrator.skills.enabled=false",
        "-c", "orchestrator.mcp.enabled=false",
        "--disable", "apps", "--disable", "plugins", "--disable", "multi_agent",
    ])


def capture_session(controller, server, session_id, destination):
    session_path = server.session_path(session_id)
    reader = (
        "from pathlib import Path; import sys; "
        "p=Path(sys.argv[1]).resolve(); root=Path('/home/agent/.codex/sessions').resolve(); "
        "assert p.is_relative_to(root) and sys.argv[2] in p.name; "
        "sys.stdout.buffer.write(p.read_bytes())"
    )
    copied = subprocess.run(
        ["docker", "exec", controller, "python", "-c", reader, session_path, session_id],
        capture_output=True, check=True, timeout=30,
    )
    destination.write_bytes(copied.stdout)
    for line in copied.stdout.splitlines():
        record = json.loads(line)
        payload = record.get("payload", {})
        if record.get("type") != "response_item" or payload.get("role") != "developer":
            continue
        for item in payload.get("content", []):
            if "(orchestrator resource:" in item.get("text", ""):
                raise RuntimeError("Codex exposed orchestrator skills to a benchmark sample")
            if "<apps_instructions>" in item.get("text", ""):
                raise RuntimeError("Codex exposed app instructions to a benchmark sample")
