"""Exercise the production Chromium graders on authored apps without inference."""

import asyncio
import json
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from types import SimpleNamespace

from inspect_ai.scorer import CORRECT, INCORRECT

from suite import benchmark_result, verify
from workspace import load_manifest, overlay_workspace, sample_workspace

FIXTURES = Path(__file__).with_name("fixtures")


def run_fixture(manifest, fixture):
    with sample_workspace(manifest) as worker:
        overlay_workspace(worker, fixture)
        return verify(worker, fixture.parent.name)


class GraderFixtures(unittest.TestCase):
    def assert_expected(self, grade, expected, path="grade"):
        for key, value in expected.items():
            field = f"{path}.{key}"
            self.assertIn(key, grade, field)
            if isinstance(value, dict):
                self.assert_expected(grade[key], value, field)
            else:
                self.assertEqual(grade[key], value, field)

    def test_passing_and_failing_submissions(self):
        topics = sorted(path for path in FIXTURES.iterdir() if path.is_dir())
        self.assertEqual(len(topics), 10)
        for topic in topics:
            for case in ("pass", "fail"):
                self.assertTrue((topic / case / "expected.json").is_file(), f"{topic.name}/{case}")
        fixtures = sorted(path.parent for path in FIXTURES.glob("*/*/expected.json"))
        manifest = load_manifest()
        scorer = benchmark_result()
        with ThreadPoolExecutor(max_workers=2) as pool:
            results = [pool.submit(run_fixture, manifest, fixture) for fixture in fixtures]
            for fixture, result in zip(fixtures, results, strict=True):
                with self.subTest(sample=fixture.parent.name, case=fixture.name):
                    grade = result.result()
                    expected = json.loads((fixture / "expected.json").read_text())
                    self.assert_expected(grade, expected)
                    state = SimpleNamespace(metadata={"verification": grade})
                    verdict = asyncio.run(scorer(state, None)).value
                    self.assertEqual(verdict, INCORRECT if fixture.name.startswith("fail") else CORRECT)
                    if verdict == INCORRECT:
                        self.assertTrue(grade["failure_explanations"], f"Missing explanation: {fixture}")
