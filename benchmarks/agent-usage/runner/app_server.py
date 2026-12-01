"""Share one Codex app-server across Inspect samples."""

import atexit
import json
import subprocess
import time
from datetime import datetime, timezone
from itertools import count
from queue import Empty, Queue
from threading import Lock, Thread

from coloph_agent_runtime import CodexResult
from coloph_agent_runtime.codex import CodexCancelledError, CodexInvocationError

SHARED_INSTRUCTIONS = "Use the installed Anta design system (@antadesign/anta) to implement the task."


class AppServer:
    def __init__(self, controller):
        self.controller = controller
        self.lock = Lock()
        self.ids = count(1)
        self.responses = {}
        self.threads = {}
        self.closed = False
        self.process = subprocess.Popen(
            [
                "docker",
                "exec",
                "-i",
                controller,
                "flock",
                "-n",
                "/home/agent/.codex/benchmark.lock",
                "codex",
                "app-server",
                "--listen",
                "stdio://",
                "-c",
                'web_search="disabled"',
                "--disable",
                "plugins",
                "--disable",
                "multi_agent",
            ],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            text=True,
            bufsize=1,
        )
        atexit.register(self.close)
        Thread(target=self.read, daemon=True).start()
        self.request(
            "initialize",
            {
                "clientInfo": {"name": "anta_benchmark", "version": "0.1.0"},
                "capabilities": {"experimentalApi": True},
            },
        )
        self.send({"method": "initialized"})

    def close(self):
        self.process.stdin.close()
        try:
            self.process.wait(timeout=3)
        except subprocess.TimeoutExpired:
            self.process.kill()
            self.process.wait()

    def read(self):
        try:
            for line in self.process.stdout:
                message = json.loads(line)
                params = message.get("params", {})
                with self.lock:
                    if "id" in message and "method" not in message:
                        queue = self.responses.get(message["id"])
                    elif "id" in message:
                        self.send(
                            {
                                "id": message["id"],
                                "error": {
                                    "code": -32601,
                                    "message": "User interaction is disabled",
                                },
                            }
                        )
                        continue
                    else:
                        queue = self.threads.get(params.get("threadId"))
                    if queue is not None:
                        queue.put(message)
        finally:
            with self.lock:
                self.closed = True
                for queue in (*self.responses.values(), *self.threads.values()):
                    queue.put(None)

    def send(self, message):
        try:
            self.process.stdin.write(json.dumps(message) + "\n")
            self.process.stdin.flush()
        except OSError as error:
            raise CodexInvocationError("Codex app-server stopped") from error

    def request(self, method, params, timeout=20):
        response = Queue()
        with self.lock:
            if self.closed:
                raise CodexInvocationError("Codex app-server stopped")
            identifier = next(self.ids)
            self.responses[identifier] = response
            try:
                self.send({"id": identifier, "method": method, "params": params})
            except Exception:
                del self.responses[identifier]
                raise
        try:
            message = response.get(timeout=max(0, timeout))
            if message is None or "error" in message:
                raise CodexInvocationError(
                    "Codex app-server stopped"
                    if message is None
                    else message["error"]["message"]
                )
            return message["result"]
        except Empty as error:
            raise CodexInvocationError(
                f"Codex app-server timed out on {method}"
            ) from error
        finally:
            with self.lock:
                del self.responses[identifier]


ITEM_TYPES = {
    "agentMessage": "agent_message",
    "commandExecution": "command_execution",
    "fileChange": "file_change",
    "mcpToolCall": "mcp_tool_call",
}


class SampleClient:
    """Adapt a dedicated app-server thread to Coloph's Codex recording interface."""

    def __init__(self, server, environment, url):
        self.server, self.environment, self.url = server, environment, url

    def capture_session(self, session_id, destination):
        thread = self.server.request("thread/read", {"threadId": session_id, "includeTurns": False})["thread"]
        session_path = thread.get("path")
        if not session_path:
            raise RuntimeError(f"Codex did not provide the session file for {session_id}.")
        reader = (
            "from pathlib import Path; import sys; "
            "p=Path(sys.argv[1]).resolve(); root=Path('/home/agent/.codex/sessions').resolve(); "
            "assert p.is_relative_to(root) and sys.argv[2] in p.name; "
            "sys.stdout.buffer.write(p.read_bytes())"
        )
        copied = subprocess.run(["docker", "exec", self.server.controller, "python", "-c", reader,
                                 session_path, session_id], capture_output=True, check=True, timeout=30)
        destination.write_bytes(copied.stdout)

    def run(self, prompt, *, cwd, options, on_event, cancel=None, **kwargs):
        deadline = time.monotonic() + options.timeout_seconds
        self.server.request(
            "environment/add",
            {
                "environmentId": self.environment,
                "execServerUrl": self.url,
            },
        )
        started = self.server.request(
            "thread/start",
            {
                "cwd": str(cwd),
                "developerInstructions": SHARED_INSTRUCTIONS,
                "model": options.model,
                "ephemeral": options.ephemeral,
                "approvalPolicy": "never",
                "sandbox": options.sandbox,
                "environments": [{"environmentId": self.environment, "cwd": str(cwd)}],
            },
        )
        thread = started["thread"]["id"]
        result = CodexResult(
            session_id=thread, model=started.get("model") or options.model
        )
        on_event({"type": "thread.started", "thread_id": thread})
        events = Queue()
        with self.server.lock:
            self.server.threads[thread] = events
        try:
            turn = self.server.request(
                "turn/start",
                {
                    "threadId": thread,
                    "input": [{"type": "text", "text": prompt}],
                    "effort": options.effort,
                    "environments": [
                        {"environmentId": self.environment, "cwd": str(cwd)}
                    ],
                },
            )["turn"]["id"]
            while time.monotonic() < deadline and not (cancel and cancel.is_set()):
                try:
                    message = events.get(timeout=0.2)
                except Empty:
                    continue
                if message is None:
                    raise CodexInvocationError("Codex app-server stopped")
                method, params = message["method"], message["params"]
                if params.get("turnId") not in (None, turn):
                    continue
                observed = datetime.now(timezone.utc).isoformat()
                on_event({"type": "app_server.notification", "observed_at": observed, "notification": message})
                if method == "item/completed":
                    item = params["item"]
                    kind = ITEM_TYPES.get(item["type"], item["type"])
                    if kind == "agent_message":
                        result.response_text = item["text"]
                    if kind:
                        on_event(
                            {
                                "type": "item.completed",
                                "observed_at": observed,
                                "item": {
                                    **item,
                                    "type": kind,
                                    "aggregated_output": item.get("aggregatedOutput"),
                                    "exit_code": item.get("exitCode"),
                                },
                            }
                        )
                elif method == "thread/tokenUsage/updated":
                    total = params["tokenUsage"]["total"]
                    result.input_tokens = total["inputTokens"]
                    result.cache_read_tokens = total["cachedInputTokens"]
                    result.output_tokens = total["outputTokens"]
                elif method == "turn/completed":
                    completed = params["turn"]
                    if completed["status"] != "completed":
                        error = (completed.get("error") or {}).get(
                            "message"
                        ) or completed["status"]
                        on_event({"type": "turn.failed", "error": {"message": error}})
                        raise CodexInvocationError(error)
                    result.terminal_event = {"type": "turn.completed"}
                    on_event(result.terminal_event)
                    return result
            self.server.request(
                "turn/interrupt", {"threadId": thread, "turnId": turn}, timeout=5
            )
            if cancel and cancel.is_set():
                raise CodexCancelledError("Codex invocation cancelled")
            raise CodexInvocationError("Codex sample timed out")
        finally:
            with self.server.lock:
                self.server.threads.pop(thread)
