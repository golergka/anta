"""Check which files can enter a benchmark worker."""

import json
import sys
import tarfile
import unittest
from pathlib import Path
from subprocess import run as run_process
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest.mock import patch

from app_server import capture_session, start_app_server
from run import infrastructure
from workspace import PRECONFIGURE_ANTA, overlay_workspace, sample_workspace


class SampleThread(unittest.TestCase):
    def test_app_server_uses_the_trusted_controller(self):
        with patch("app_server.CodexAppServer") as server:
            self.assertIs(start_app_server("controller"), server.return_value)

        command, = server.call_args.args
        self.assertEqual(command[:4], ["docker", "exec", "-i", "controller"])
        self.assertIn("app-server", command)
        self.assertIn('web_search="disabled"', command)

    def test_session_capture_rejects_orchestrator_skill_instructions(self):
        def record(text):
            return json.dumps({"type": "response_item", "payload": {
                "role": "developer", "content": [{"type": "input_text", "text": text}],
            }}).encode() + b"\n"

        server = SimpleNamespace(session_path=lambda _: "/home/agent/.codex/sessions/sample.jsonl")
        with TemporaryDirectory() as temporary:
            destination = Path(temporary) / "session.jsonl"
            with patch("app_server.subprocess.run", return_value=SimpleNamespace(stdout=record("Built-in skills"))):
                capture_session("controller", server, "sample", destination)
            with patch("app_server.subprocess.run", return_value=SimpleNamespace(
                stdout=record("- plugin:skill (orchestrator resource: skill://plugin/skill)")
            )):
                with self.assertRaisesRegex(RuntimeError, "exposed orchestrator skills"):
                    capture_session("controller", server, "sample", destination)
            with patch("app_server.subprocess.run", return_value=SimpleNamespace(
                stdout=record("<apps_instructions>Apps</apps_instructions>")
            )):
                with self.assertRaisesRegex(RuntimeError, "exposed app instructions"):
                    capture_session("controller", server, "sample", destination)


class WorkerMounts(unittest.TestCase):
    def test_controller_and_proxy_reuse_the_local_runtime_image(self):
        image = "sha256:runtime"
        with patch("run.docker", return_value=SimpleNamespace(returncode=0)) as docker:
            with infrastructure(None, {"runtime_image": image}):
                pass

        operations = [call.args for call in docker.call_args_list]
        self.assertLessEqual({args[0] for args in operations}, {"run", "exec", "rm", "volume"})
        launches = [args for args in operations if args[0] == "run"]
        proxy, controller = launches
        self.assertEqual(proxy[-4:], ("--entrypoint", "python", image, "/opt/proxy.py"))
        self.assertEqual(controller[-2:], (image, "proxy"))
        self.assertIn("--network=none", controller)
        for args in launches:
            self.assertIn("--pull=never", args)

    def test_worker_mounts_the_prepared_package_and_declares_it_before_use(self):
        manifest = {"runtime_image": "sha256:worker", "anta_artifact": "packages/selected"}
        with TemporaryDirectory() as temporary:
            build = Path(temporary)
            artifact = build / manifest["anta_artifact"]
            starter = artifact / "starter"
            starter.mkdir(parents=True)
            (starter / ".anta.tgz").touch()
            with (
                patch("workspace.BUILD", build),
                patch("workspace.docker", return_value=SimpleNamespace(returncode=0)) as docker,
            ):
                with sample_workspace(manifest) as worker:
                    launch, ready, declare = [call.args for call in docker.call_args_list]

        mounts = [launch[index + 1] for index, arg in enumerate(launch) if arg == "--mount"]
        self.assertEqual(mounts, [
            f"type=bind,src={artifact / 'package'},dst=/workspace/node_modules/@antadesign/anta,readonly",
            f"type=bind,src={artifact / 'source'},dst=/opt/anta-source,readonly",
            f"type=bind,src={starter},dst=/opt/anta-starter,readonly",
        ])
        self.assertEqual(launch[-1], manifest["runtime_image"])
        self.assertIn("--pull=never", launch)
        self.assertEqual(ready, ("exec", worker, "python", "/opt/bridge.py", "ready"))
        self.assertEqual(declare, (
            "exec", worker, "sh", "-ec",
            "cp /opt/anta-starter/package*.json . && ln -s /opt/anta-starter/.anta.tgz .anta.tgz",
        ))
        self.assertEqual(docker.call_args.args, ("rm", "-fv", worker))


class StarterFiles(unittest.TestCase):
    def test_preconfigured_app_entry_loads_bundle_without_adding_interface_code(self):
        with TemporaryDirectory() as temporary:
            entry = Path(temporary) / "src" / "main.tsx"
            entry.parent.mkdir()
            source = "import { App } from './App'\n"
            entry.write_text(source)
            run_process([sys.executable, "-c", PRECONFIGURE_ANTA], cwd=temporary, check=True)
            self.assertEqual(entry.read_text(), (
                "import '@antadesign/anta/bundle.css'\n"
                "import '@antadesign/anta/bundle'\n\n"
                + source
            ))

    def test_only_app_source_is_sent(self):
        with TemporaryDirectory() as temporary:
            fixture = Path(temporary)
            (fixture / "src").mkdir()
            (fixture / "src" / "App.tsx").write_text("export const App = () => null")
            (fixture / "prompt.md").write_text("sample instructions")
            (fixture / "expected.json").write_text("{}")
            (fixture / "review.md").write_text("private grading notes")

            def check_archive(*args, stdin, **kwargs):
                with tarfile.open(fileobj=stdin) as archive:
                    self.assertEqual(archive.getnames(), ["src/App.tsx"])

            with (
                patch("workspace.subprocess.run", side_effect=check_archive) as send,
                patch("workspace.docker") as docker,
            ):
                overlay_workspace("test-worker", fixture)
                send.assert_called_once()
                docker.assert_not_called()

            (fixture / "src" / "private.ts").symlink_to(fixture / "review.md")
            with self.assertRaises(ValueError), patch("workspace.subprocess.run") as send:
                overlay_workspace("test-worker", fixture)
            send.assert_not_called()

    def test_project_metadata_renames_the_app_without_changing_dependencies(self):
        with TemporaryDirectory() as temporary:
            root = Path(temporary)
            starter = root / "starter"
            worker = root / "worker"
            (starter / "src").mkdir(parents=True)
            (starter / "src" / "App.tsx").touch()
            (starter / "project.json").write_text(
                json.dumps({"name": "team-reports", "title": "Team & usage <reports>"})
            )
            worker.mkdir()
            package = {"name": "starter-project", "dependencies": {"@antadesign/anta": "file:.anta.tgz"}}
            lock = {"name": "starter-project", "packages": {"": package}}
            (worker / "package.json").write_text(json.dumps(package))
            (worker / "package-lock.json").write_text(json.dumps(lock))
            (worker / "index.html").write_text("<title>Starter Project</title>")

            def check_archive(*args, stdin, **kwargs):
                with tarfile.open(fileobj=stdin) as archive:
                    self.assertEqual(archive.getnames(), ["src/App.tsx"])

            def run_in_worker(operation, container, interpreter, *args):
                self.assertEqual((operation, container, interpreter), ("exec", "test-worker", "python"))
                run_process([sys.executable, *args], cwd=worker, check=True)

            with (
                patch("workspace.subprocess.run", side_effect=check_archive),
                patch("workspace.docker", side_effect=run_in_worker),
            ):
                overlay_workspace("test-worker", starter)

            package["name"] = lock["name"] = "team-reports"
            self.assertEqual(json.loads((worker / "package.json").read_text()), package)
            self.assertEqual(json.loads((worker / "package-lock.json").read_text()), lock)
            self.assertEqual((worker / "index.html").read_text(), "<title>Team &amp; usage &lt;reports&gt;</title>")
