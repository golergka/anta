"""Check evaluation naming and publication without running an agent."""

import base64
import json
import os
import subprocess
import sys
import time
import unittest
from contextlib import contextmanager
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest.mock import patch

import run


@contextmanager
def fake_infrastructure(_auth_volume, _manifest):
    yield "controller"


class RunPublishing(unittest.TestCase):
    def setUp(self):
        revision = patch.object(run, "runner_revision", return_value={
            "runner_commit": "runner-test", "runner_dirty_checkout": False,
        })
        revision.start()
        self.addCleanup(revision.stop)
        package_check = patch.object(run, "require_checkout_package")
        package_check.start()
        self.addCleanup(package_check.stop)
        copy_package = patch.object(run, "copy_checkout_package")
        self.copy_package = copy_package.start()
        self.addCleanup(copy_package.stop)

    def test_runner_config_selects_codex_home_and_prevents_fallback(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            default_home = root / "default"
            default_home.mkdir()
            alternate_home = root / "alternate"
            alternate_home.mkdir()
            payload = base64.urlsafe_b64encode(json.dumps({"exp": time.time() + 600}).encode()).decode().rstrip("=")
            for home in (default_home, alternate_home):
                (home / "auth.json").write_text(json.dumps({
                    "auth_mode": "chatgpt",
                    "tokens": {
                        "access_token": f"header.{payload}.signature",
                        "id_token": "id",
                        "account_id": home.name,
                        "refresh_token": "refresh",
                    },
                }))
            (root / ".env.codex").write_text(f"CODEX_HOME={alternate_home}\n")

            with patch.object(run, "HERE", root), patch.dict(os.environ, {"CODEX_HOME": str(default_home)}, clear=True):
                snapshot = run.host_auth()
                target = root / "snapshot"
                snapshot.install([sys.executable, "-c", "import sys; open(sys.argv[1], 'w').write(sys.stdin.read())",
                                  str(target)])
                tokens = json.loads(target.read_text())["tokens"]
                self.assertEqual(tokens["account_id"], "alternate")
                self.assertEqual(tokens["refresh_token"], "")
                (alternate_home / "auth.json").unlink()
                with self.assertRaisesRegex(SystemExit, "CODEX_HOME"):
                    run.host_auth()

    def test_account_file_without_codex_home_cannot_use_another_login(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            (root / ".env.codex").write_text("CODEX_HOME=\n")
            with patch.object(run, "HERE", root), patch.object(run.CodexSubscriptionAuth, "from_local") as auth:
                with self.assertRaisesRegex(SystemExit, "Set CODEX_HOME"):
                    run.host_auth()
                auth.assert_not_called()

    def test_retry_recreates_onboarding_network_with_original_environment(self):
        manifest = {"anta_commit": "test", "runtime_image": "image"}
        identity = run.hashlib.sha256(json.dumps([manifest, run.runner_revision()], sort_keys=True).encode()).hexdigest()
        with TemporaryDirectory() as directory:
            log = Path(directory) / "original.eval"
            log.touch()
            spec = SimpleNamespace(task_args={"cohort": "onboarding"}, metadata={"benchmark_environment": identity})
            argv = ["run.py", "retry", "--no-publish", str(log), "--max-samples", "8"]
            with patch.object(sys, "argv", argv), patch.object(run, "load_manifest", return_value=manifest), \
                 patch.object(run, "read_eval_log", return_value=SimpleNamespace(eval=spec)), \
                 patch.object(run, "host_auth", return_value=None), patch.object(run, "infrastructure", fake_infrastructure), \
                 patch.object(run, "install_network", return_value=fake_infrastructure(None, None)), \
                 patch.object(run, "docker", return_value=SimpleNamespace(returncode=0, stdout="Logged in using ChatGPT", stderr="")), \
                 patch.object(run.subprocess, "run") as execute:
                run.main()
            command = execute.call_args.args[0]
            self.assertEqual(command[2:4], ["eval-retry", str(log.resolve())])
            self.copy_package.assert_not_called()
            self.assertEqual(execute.call_args.kwargs["env"]["ANTA_INSTALL_NETWORK"], "controller")

            spec.metadata["benchmark_environment"] = "mismatch"
            with patch.object(sys, "argv", argv), patch.object(run, "load_manifest", return_value=manifest), \
                 patch.object(run, "read_eval_log", return_value=SimpleNamespace(eval=spec)), \
                 patch.object(run, "infrastructure") as infrastructure, self.assertRaises(SystemExit):
                run.main()
            infrastructure.assert_not_called()

    def test_retry_accepts_json_log(self):
        manifest = {"anta_commit": "test", "runtime_image": "image"}
        identity = run.hashlib.sha256(json.dumps([manifest, run.runner_revision()], sort_keys=True).encode()).hexdigest()
        with TemporaryDirectory() as directory:
            log = Path(directory) / "original.json"
            log.touch()
            spec = SimpleNamespace(task_args={}, metadata={"benchmark_environment": identity})
            with patch.object(sys, "argv", ["run.py", "retry", "--no-publish", str(log)]), \
                 patch.object(run, "load_manifest", return_value=manifest), \
                 patch.object(run, "read_eval_log", return_value=SimpleNamespace(eval=spec)), \
                 patch.object(run, "host_auth", return_value=None), \
                 patch.object(run, "infrastructure", fake_infrastructure), \
                 patch.object(run, "docker", return_value=SimpleNamespace(returncode=0, stdout="Logged in using ChatGPT", stderr="")), \
                 patch.object(run.subprocess, "run") as execute:
                run.main()
            self.assertEqual(execute.call_args.args[0][2:4], ["eval-retry", str(log.resolve())])

    def test_incomplete_dirty_run_does_not_offer_retry_and_complete_logs_publish(self):
        api = SimpleNamespace(space_info=lambda _: SimpleNamespace(sdk="static", host="https://example.com", private=False))
        def evaluate(command, **kwargs):
            log_dir = Path(command[command.index("--log-dir") + 1])
            for name in ("a-incomplete.json", "b-complete.eval", "c-complete.eval"):
                (log_dir / name).touch()
        def read(log, **kwargs):
            incomplete = log.name.startswith("a-")
            return SimpleNamespace(status="error" if incomplete else "success", results=SimpleNamespace(
                completed_samples=1 if incomplete else 2, total_samples=2))
        with TemporaryDirectory() as directory:
            argv = ["run.py", "eval", "suite.py", "--name", "Dirty", "--log-dir", directory]
            with patch.object(sys, "argv", argv), patch.dict(os.environ, {"ANTA_HF_SPACE": "a/b"}, clear=True), \
                 patch.object(run, "runner_revision", return_value={"runner_commit": "test", "runner_dirty_checkout": True}), \
                 patch.object(run, "get_token", return_value="test"), patch.object(run, "HfApi", return_value=api), \
                 patch.object(run, "load_dotenv"), patch.object(run, "host_auth", return_value=None), \
                 patch.object(run, "infrastructure", fake_infrastructure), \
                 patch.object(run, "load_manifest", return_value={"anta_commit": "test"}), \
                 patch.object(run, "docker", return_value=SimpleNamespace(returncode=0, stdout="Logged in using ChatGPT", stderr="")), \
                 patch.object(run, "read_eval_log", side_effect=read), \
                 patch.object(run.subprocess, "run", side_effect=evaluate), \
                 patch.object(run, "publish", side_effect=[RuntimeError("upload error"), "published"]) as publish, \
                 self.assertRaises(SystemExit) as raised:
                run.main()
            message = str(raised.exception)
            self.assertIn("dirty runner checkout", message)
            self.assertIn("Publishing failed", message)
            self.assertNotIn("run.py retry", message)
            self.assertEqual([call.args[0].name for call in publish.call_args_list], ["b-complete.eval", "c-complete.eval"])

    def test_incomplete_log_stays_local_when_inspect_exits_normally(self):
        api = SimpleNamespace(space_info=lambda _: SimpleNamespace(sdk="static", host="https://example.com", private=False))

        def evaluate(command, **kwargs):
            log_dir = Path(command[command.index("--log-dir") + 1])
            (log_dir / "retry.eval").touch()

        for status, completed in (("error", 9), ("success", 9), ("cancelled", 10)):
            with self.subTest(status=status, completed=completed), TemporaryDirectory() as directory:
                header = SimpleNamespace(status=status, results=SimpleNamespace(completed_samples=completed, total_samples=10))
                argv = ["run.py", "eval", "suite.py", "--name", "Incomplete", "--log-dir", directory]
                with (
                    patch.object(sys, "argv", argv),
                    patch.dict(os.environ, {"ANTA_HF_SPACE": "a/b"}),
                    patch.object(run, "get_token", return_value="test"),
                    patch.object(run, "HfApi", return_value=api),
                    patch.object(run, "load_dotenv"),
                    patch.object(run, "host_auth", return_value=None),
                    patch.object(run, "infrastructure", fake_infrastructure),
                    patch.object(run, "load_manifest", return_value={"anta_commit": "test"}),
                    patch.object(run, "docker", return_value=SimpleNamespace(returncode=0, stdout="Logged in using ChatGPT", stderr="")),
                    patch.object(run, "read_eval_log", return_value=header),
                    patch.object(run.subprocess, "run", side_effect=evaluate),
                    patch.object(run, "publish") as publish,
                    self.assertRaisesRegex(SystemExit, "Evaluation incomplete"),
                ):
                    run.main()
                publish.assert_not_called()
                self.assertEqual(len(list(Path(directory).rglob("retry.eval"))), 1)

    def test_named_evaluation_publishes_only_its_own_log(self):
        header = SimpleNamespace(status="success", results=SimpleNamespace(completed_samples=10, total_samples=10))
        with TemporaryDirectory() as directory, patch.object(run, "read_eval_log", return_value=header):
            parent = Path(directory)
            (parent / "old.eval").write_text("old")
            api = SimpleNamespace(space_info=lambda _: SimpleNamespace(sdk="static", host="https://example.com", private=False))

            def evaluate(command, **kwargs):
                log_dir = Path(command[command.index("--log-dir") + 1])
                (log_dir / "new.eval").write_text("new")
                self.assertEqual(command[command.index("--tags") + 1], "experiment,baseline")
                self.assertIn('run_name="Baseline run"', command)
                self.assertNotIn("HF_TOKEN", kwargs["env"])
                self.assertEqual(kwargs["env"]["ANTA_BENCHMARK_MANIFEST"], '{"anta_commit": "test"}')
                self.assertEqual(json.loads(kwargs["env"]["ANTA_BENCHMARK_RUNNER"])["runner_commit"], "runner-test")
                self.assertEqual(command[command.index("--model") + 1], "codex/gpt-5.6-luna")
                self.assertIn("agent_model=gpt-5.6-luna", command)

            argv = ["run.py", "eval", "suite.py", "--name", "Baseline run",
                    "--tags", "experiment,baseline", "--log-dir", directory]
            with patch.object(sys, "argv", argv), patch.dict(os.environ, {"ANTA_HF_SPACE": "a/b", "HF_TOKEN": "secret"}), \
                 patch.object(run, "get_token", return_value="secret"), patch.object(run, "HfApi", return_value=api), \
                 patch.object(run, "load_dotenv"), patch.object(run, "host_auth", return_value=None), \
                 patch.object(run, "infrastructure", fake_infrastructure), \
                 patch.object(run, "load_manifest", return_value={"anta_commit": "test"}), \
                 patch.object(run, "docker", return_value=SimpleNamespace(returncode=0, stdout="Logged in using ChatGPT", stderr="")), \
                 patch.object(run.subprocess, "run", side_effect=evaluate), patch.object(run, "publish", return_value="published") as publish:
                run.main()
            self.assertEqual(publish.call_count, 1)
            self.assertEqual(publish.call_args.args[0].name, "new.eval")
            self.assertEqual(publish.call_args.args[0].parent.parent, parent.resolve())

    def test_live_run_uses_private_bucket_and_publishes_local_copy(self):
        header = SimpleNamespace(status="success", results=SimpleNamespace(completed_samples=10, total_samples=10))
        with TemporaryDirectory() as directory, patch.object(run, "read_eval_log", return_value=header):
            argv = ["run.py", "eval", "suite.py", "--name", "Live", "--log-dir", directory]
            def space_info(space_id):
                return (SimpleNamespace(sdk="static", host="https://public.example", private=False)
                        if space_id == "a/public" else SimpleNamespace(host="https://live.example", private=True, sdk="docker"))
            api = SimpleNamespace(space_info=space_info, bucket_info=lambda _: SimpleNamespace(private=True))
            def evaluate(command, **kwargs):
                self.assertRegex(command[command.index("--log-dir") + 1], r"^hf://buckets/a/logs/runs/run-[0-9a-f]+$")
                self.assertEqual(command[command.index("--log-shared") + 1], "10")
                self.assertIn('run_name="Live"', command)
                self.assertNotIn("--tags", command)
                self.assertEqual(kwargs["env"]["HF_TOKEN"], "secret")
            def copy_logs(remote, local, token):
                self.assertEqual(token, "secret")
                (local / "new.eval").write_text("complete")
            env = {"ANTA_HF_SPACE": "a/public", "ANTA_HF_LIVE_SPACE": "a/live",
                   "ANTA_HF_LIVE_LOG_DIR": "hf://buckets/a/logs/runs"}
            with patch.object(sys, "argv", argv), patch.dict(os.environ, env, clear=True), \
                 patch.object(run, "get_token", return_value="secret"), patch.object(run, "HfApi", return_value=api), \
                 patch.object(run, "load_dotenv"), patch.object(run, "host_auth", return_value=None), \
                 patch.object(run, "infrastructure", fake_infrastructure), \
                 patch.object(run, "load_manifest", return_value={"anta_commit": "test"}), \
                 patch.object(run, "docker", return_value=SimpleNamespace(returncode=0, stdout="Logged in using ChatGPT", stderr="")), \
                 patch.object(run.subprocess, "run", side_effect=evaluate), \
                 patch.object(run, "copy_live_logs", side_effect=copy_logs), \
                 patch.object(run, "publish", return_value="published") as publish:
                run.main()
            self.assertEqual(publish.call_args.args[0].read_text(), "complete")

    def test_copy_live_logs_stages_successful_and_failed_downloads(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            def download(_remote, local):
                Path(local).write_bytes(b"complete log")
            filesystem = SimpleNamespace(glob=lambda _: ["buckets/a/b/new.eval"],
                                         isdir=lambda _: False, get_file=download)
            with patch.object(run, "HfFileSystem", return_value=filesystem):
                run.copy_live_logs("hf://buckets/a/b", root, "secret")
            self.assertEqual((root / "new.eval").read_bytes(), b"complete log")
            self.assertEqual([path.name for path in root.iterdir()], ["new.eval"])

            def fail(_remote, local):
                Path(local).write_bytes(b"partial")
                raise OSError("download interrupted")
            filesystem.glob = lambda _: ["buckets/a/b/failed.eval"]
            filesystem.get_file = fail
            with patch.object(run, "HfFileSystem", return_value=filesystem), self.assertRaises(OSError):
                run.copy_live_logs("hf://buckets/a/b", root, "secret")
            self.assertEqual([path.name for path in root.iterdir()], ["new.eval"])

    def test_copy_live_logs_never_overwrites_existing_log(self):
        with TemporaryDirectory() as directory:
            target = Path(directory) / "original.eval"
            target.write_text("original")
            filesystem = SimpleNamespace(glob=lambda _: ["buckets/a/b/original.eval"], isdir=lambda _: False)
            with patch.object(run, "HfFileSystem", return_value=filesystem), self.assertRaises(FileExistsError):
                run.copy_live_logs("hf://buckets/a/b", Path(directory), "secret")
            self.assertEqual(target.read_text(), "original")

    def test_name_required_before_infrastructure(self):
        with patch.object(sys, "argv", ["run.py", "eval", "suite.py", "--no-publish"]), \
             patch.object(run, "infrastructure") as infrastructure, self.assertRaises(SystemExit):
            run.main()
        infrastructure.assert_not_called()

    def test_failed_evaluation_does_not_publish(self):
        with TemporaryDirectory() as directory:
            argv = ["run.py", "eval", "suite.py", "--name", "Failing run", "--log-dir", directory]
            api = SimpleNamespace(space_info=lambda _: SimpleNamespace(sdk="static", host="https://example.com", private=False))
            with patch.object(sys, "argv", argv), patch.object(run, "host_auth", return_value=None), \
                 patch.dict(os.environ, {"ANTA_HF_SPACE": "a/b"}), patch.object(run, "load_dotenv"), \
                 patch.object(run, "get_token", return_value="test"), patch.object(run, "HfApi", return_value=api), \
                 patch.object(run, "infrastructure", fake_infrastructure), \
                 patch.object(run, "load_manifest", return_value={"anta_commit": "test"}), \
                 patch.object(run, "docker", return_value=SimpleNamespace(returncode=0, stdout="Logged in using ChatGPT", stderr="")), \
                 patch.object(run.subprocess, "run", side_effect=subprocess.CalledProcessError(1, "inspect")), \
                 patch.object(run, "publish") as publish, self.assertRaises(subprocess.CalledProcessError):
                run.main()
            publish.assert_not_called()

    def test_local_run_does_not_require_credentials_or_publish(self):
        with TemporaryDirectory() as directory:
            argv = ["run.py", "eval", "suite.py", "--name", "Local", "--no-publish", "--log-dir", directory]
            with patch.object(sys, "argv", argv), patch.object(run, "host_auth", return_value=None), \
                 patch.object(run, "infrastructure", fake_infrastructure), \
                 patch.object(run, "load_manifest", return_value={"anta_commit": "test"}), \
                 patch.object(run, "docker", return_value=SimpleNamespace(returncode=0, stdout="Logged in using ChatGPT", stderr="")), \
                 patch.object(run.subprocess, "run"), patch.object(run, "HfApi") as api, \
                 patch.object(run, "publish") as publish:
                run.main()
            api.assert_not_called()
            publish.assert_not_called()

    def test_selected_model_is_used_for_inspect_and_codex(self):
        with TemporaryDirectory() as directory:
            argv = ["run.py", "eval", "suite.py", "--name", "Named", "--no-publish", "--log-dir", directory,
                    "--agent-model", "example-model", "-T", "context_level=2"]
            with patch.object(sys, "argv", argv), patch.object(run, "host_auth", return_value=None), \
                 patch.object(run, "infrastructure", fake_infrastructure), \
                 patch.object(run, "load_manifest", return_value={"anta_commit": "test"}), \
                 patch.object(run, "docker", return_value=SimpleNamespace(returncode=0, stdout="Logged in using ChatGPT", stderr="")), \
                 patch.object(run.subprocess, "run") as evaluate:
                run.main()
            command = evaluate.call_args.args[0]
            self.assertEqual(command[command.index("--model") + 1], "codex/example-model")
            self.assertIn("agent_model=example-model", command)
            self.assertIn("context_level=2", command)

    def test_conflicting_models_fail_before_infrastructure(self):
        argv = ["run.py", "eval", "suite.py", "--name", "Named", "--no-publish",
                "--agent-model", "one", "-T", "agent_model=two"]
        with patch.object(sys, "argv", argv), patch.object(run, "infrastructure") as infrastructure, \
             self.assertRaises(SystemExit):
            run.main()
        infrastructure.assert_not_called()


if __name__ == "__main__":
    unittest.main()
