"""Check the Codex model identity in a real Inspect log."""

import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from inspect_ai.log import read_eval_log

RUNNER = Path(__file__).resolve().parents[1]


class InspectCodexModel(unittest.TestCase):
    def test_inspect_records_the_external_model(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            task = root / "task.py"
            task.write_text(
                "from inspect_ai import task, Task\n"
                "from inspect_ai.dataset import Sample\n"
                "from inspect_ai.solver import solver\n"
                "@solver\n"
                "def external():\n"
                " async def solve(state, generate):\n"
                "  return state\n"
                " return solve\n"
                "@task\n"
                "def example():\n"
                " return Task(dataset=[Sample(input='Hello')], solver=external())\n"
            )
            subprocess.run(
                [sys.executable, str(RUNNER / "inspect_codex.py"), "eval", str(task), "--model",
                 "codex/example-model", "--log-dir", str(root / "logs"), "--display", "none"],
                cwd=RUNNER, check=True, capture_output=True, text=True,
            )
            log = read_eval_log(str(next((root / "logs").glob("*.eval"))), header_only=True)
            self.assertEqual(log.status, "success")
            self.assertEqual(log.eval.model, "codex/example-model")


if __name__ == "__main__":
    unittest.main()
