import subprocess
import unittest
from pathlib import Path

from grading import validate_outcome
from host_node import pinned_node


class GradeContractTest(unittest.TestCase):
    def test_browser_grader_contract(self):
        subprocess.run([pinned_node(), "--test", str(Path(__file__).with_name("test_grade_checks.mjs"))], check=True)

    def test_requires_use_and_behavior(self):
        good = {"use": False, "behaviorScore": 1, "steps": {"visible": True}}
        validate_outcome(good)
        for change in ({"use": None}, {"use": 1}, {"behaviorScore": None},
                       {"behaviorScore": float('nan')}, {"behaviorScore": 1.1},
                       {"steps": {}}, {"steps": {"label": "not a check"}}):
            with self.subTest(change=change), self.assertRaises(ValueError):
                validate_outcome({**good, **change})


if __name__ == '__main__':
    unittest.main()
