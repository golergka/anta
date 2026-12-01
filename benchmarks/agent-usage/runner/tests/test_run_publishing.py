"""Check evaluation naming and publication without running an agent."""

import os
import subprocess
import sys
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
    def test_named_evaluation_publishes_only_its_own_log(self):
        with TemporaryDirectory() as directory:
            parent = Path(directory)
            (parent / "old.eval").write_text("old")
            api = SimpleNamespace(space_info=lambda _: SimpleNamespace(sdk="static", host="https://example.com", private=False))

            def evaluate(command, **kwargs):
                log_dir = Path(command[command.index("--log-dir") + 1])
                (log_dir / "new.eval").write_text("new")
                self.assertEqual(command[command.index("--tags") + 1], "Baseline run,experiment")
                self.assertIn("run_name=Baseline run", command)
                self.assertNotIn("HF_TOKEN", kwargs["env"])
                self.assertEqual(kwargs["env"]["ANTA_BENCHMARK_MANIFEST"], '{"anta_commit": "test"}')
                self.assertEqual(command[command.index("--model") + 1], "codex/gpt-5.6-luna")
                self.assertIn("agent_model=gpt-5.6-luna", command)

            argv = ["run.py", "eval", "suite.py", "--name", "Baseline run", "--tags", "experiment", "--log-dir", directory]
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
