"""Check which files can enter a benchmark worker."""

import tarfile
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest.mock import Mock, patch

from app_server import SHARED_INSTRUCTIONS, SampleClient
from run import infrastructure
from workspace import overlay_workspace, sample_workspace


class SampleThread(unittest.TestCase):
    def test_shared_instructions_go_to_thread_start(self):
        server = Mock()
        server.request.side_effect = [None, RuntimeError("stop after thread start")]
        client = SampleClient(server, "worker", "worker URL")
        options = SimpleNamespace(timeout_seconds=10, model="luna", ephemeral=True, sandbox="read-only")

        with self.assertRaisesRegex(RuntimeError, "stop after thread start"):
            client.run("Sample task", cwd="/workspace", options=options, on_event=Mock())

        method, params = server.request.call_args.args
        self.assertEqual(method, "thread/start")
        self.assertEqual(params["developerInstructions"], SHARED_INSTRUCTIONS)
        self.assertNotIn("Sample task", params["developerInstructions"])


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

    def test_worker_mounts_only_the_prepared_package_and_source(self):
        build = Path("/host/.build")
        artifact = "packages/selected"
        manifest = {"runtime_image": "sha256:worker", "anta_artifact": artifact}
        with (
            patch("workspace.BUILD", build),
            patch("workspace.docker", return_value=SimpleNamespace(returncode=0)) as docker,
        ):
            with sample_workspace(manifest):
                command = docker.call_args_list[0].args

        mounts = [command[index + 1] for index, arg in enumerate(command) if arg == "--mount"]
        self.assertEqual(mounts, [
            f"type=bind,src={build / artifact / 'package'},dst=/workspace/node_modules/@antadesign/anta,readonly",
            f"type=bind,src={build / artifact / 'source'},dst=/opt/anta-source,readonly",
        ])
        self.assertEqual(command[-1], manifest["runtime_image"])
        self.assertIn("--pull=never", command)
        self.assertLessEqual({call.args[0] for call in docker.call_args_list}, {"run", "exec", "rm", "logs"})


class StarterFiles(unittest.TestCase):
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

            with patch("workspace.subprocess.run", side_effect=check_archive) as send:
                overlay_workspace("test-worker", fixture)
                send.assert_called_once()

            (fixture / "src" / "private.ts").symlink_to(fixture / "review.md")
            with self.assertRaises(ValueError), patch("workspace.subprocess.run") as send:
                overlay_workspace("test-worker", fixture)
            send.assert_not_called()
