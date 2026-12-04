"""Exercise the grader diagnostic contract without a browser."""

import subprocess
import unittest
from pathlib import Path

from host_node import pinned_node


class UseChecksTest(unittest.TestCase):
    def test_node_contract(self):
        test_file = Path(__file__).with_name("use-checks.test.mjs")
        result = subprocess.run([pinned_node(), "--test", str(test_file)], capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
