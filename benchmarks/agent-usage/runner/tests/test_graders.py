"""Exercise the production Chromium graders on authored apps without inference."""

import asyncio
import json
import os
import unittest
from concurrent.futures import ThreadPoolExecutor
from types import SimpleNamespace

from inspect_ai.scorer import CORRECT, INCORRECT

from grading import SAMPLES, verify
from suite import benchmark_result
from workspace import load_manifest, overlay_workspace, sample_workspace

def run_fixture(manifest, fixture):
    with sample_workspace(manifest) as worker:
        overlay_workspace(worker, fixture)
        return verify(worker, fixture.parent.parent.name)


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
        topics = sorted(path for path in SAMPLES.iterdir() if path.is_dir() and not path.name.startswith("onboarding-"))
        selected = set(os.environ.get("ANTA_FIXTURE_SAMPLES", "").split())
        if selected:
            missing = selected.difference(topic.name for topic in topics)
            self.assertFalse(missing, f"Unknown samples: {', '.join(sorted(missing))}")
            topics = [topic for topic in topics if topic.name in selected]
        self.assertTrue(topics)
        for topic in topics:
            for case in ("pass", "fail"):
                self.assertTrue((topic / "fixtures" / case / "expected.json").is_file(), f"{topic.name}/{case}")
        fixtures = [path.parent for topic in topics for path in sorted(topic.glob("fixtures/*/expected.json"))]
        manifest = load_manifest()
        scorer = benchmark_result()
        with ThreadPoolExecutor(max_workers=2) as pool:
            results = [pool.submit(run_fixture, manifest, fixture) for fixture in fixtures]
            for fixture, result in zip(fixtures, results, strict=True):
                with self.subTest(sample=fixture.parent.parent.name, case=fixture.name):
                    grade = result.result()
                    expected = json.loads((fixture / "expected.json").read_text())
                    self.assert_expected(grade, expected)
                    if grade["use"] is False:
                        self.assertTrue(grade.get("useFailures"), f"Missing use failure: {fixture}")
                    if fixture.parent.parent.name == "362-dialog-tooltip-escape" and fixture.name == "fail-missing-both":
                        self.assertEqual(set(grade["useFailures"]), {
                            "Expected one Anta settings dialog (a-dialog); found 0.",
                            "Expected one Anta help tooltip (a-tooltip); found 0.",
                        })
                    if fixture.parent.parent.name == "362-dialog-tooltip-escape" and fixture.name == "fail":
                        self.assertEqual(set(grade["useFailures"]), {
                            "The Anta settings dialog (a-dialog) is not registered as a custom element.",
                            "The Anta help tooltip (a-tooltip) is not registered as a custom element.",
                        })
                    if grade.get("sourceScore") == 0:
                        self.assertTrue(grade.get("sourceFailures"), f"Missing source failure: {fixture}")
                    state = SimpleNamespace(metadata={"verification": grade})
                    verdict = asyncio.run(scorer(state, None)).value["result"]
                    self.assertEqual(verdict, INCORRECT if fixture.name.startswith("fail") else CORRECT)
                    if verdict == INCORRECT:
                        self.assertTrue(grade["failure_explanations"], f"Missing explanation: {fixture}")
