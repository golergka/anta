"""Run the shared browser checks against the prepared Anta package."""

import unittest
from pathlib import Path

from workspace import docker, load_manifest, sample_workspace


class SharedChecksTest(unittest.TestCase):
    def test_browser_contract(self):
        runner = Path(__file__).resolve().parent.parent
        with sample_workspace(load_manifest()) as worker:
            docker("exec", worker, "mkdir", "-p", "/tmp/shared-checks/tests")
            docker("cp", str(runner / "browser.mjs"), f"{worker}:/tmp/shared-checks/browser.mjs")
            docker("cp", str(runner / "tests/shared-checks.test.mjs"),
                   f"{worker}:/tmp/shared-checks/tests/shared-checks.test.mjs")
            result = docker("exec", worker, "node", "--test",
                            "/tmp/shared-checks/tests/shared-checks.test.mjs",
                            timeout=120, check=False)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
