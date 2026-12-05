"""Run shared browser checks against the installed benchmark package."""

import unittest

from grading import GRADER_MODULES
from workspace import HERE, docker, load_manifest, sample_workspace


class SharedChecksTest(unittest.TestCase):
    def test_browser_contract(self):
        with sample_workspace(load_manifest()) as worker:
            directory = docker("exec", worker, "mktemp", "-d").stdout.strip()
            docker("exec", worker, "mkdir", "-p", f"{directory}/tests")
            for module in GRADER_MODULES:
                docker("cp", str(HERE / module), f"{worker}:{directory}/{module}")
            docker("cp", str(HERE / "tests/shared-checks.test.mjs"),
                   f"{worker}:{directory}/tests/shared-checks.test.mjs")
            result = docker("exec", worker, "node", "--test",
                            f"{directory}/tests/shared-checks.test.mjs", timeout=120, check=False)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)


if __name__ == "__main__":
    unittest.main()
