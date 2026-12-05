"""Exercise the production Chromium graders on authored apps without inference."""

import asyncio
import json
import os
import unittest
from concurrent.futures import ThreadPoolExecutor
from types import SimpleNamespace

from inspect_ai.scorer import CORRECT, INCORRECT

from grading import SAMPLES, verify
from sample_attribution import setup_mode
from suite import benchmark_result, sample_contexts
from workspace import configure_anta, load_manifest, overlay_workspace, sample_workspace

def run_fixture(manifest, fixture, level):
    with sample_workspace(manifest) as worker:
        overlay_workspace(worker, fixture)
        return verify(worker, fixture.parent.parent.name, context_level=level, build_preview=False)


class GraderFixtures(unittest.TestCase):
    def test_setup_policy_in_the_browser(self):
        manifest = load_manifest()
        cases = (
            ("181-controlled-dialog-request", "fail-unregistered", 21, True),
            ("170-menu-registration", "fail", 20, False),
        )
        for sample_id, fixture, level, passes in cases:
            with self.subTest(sample=sample_id), sample_workspace(manifest) as worker:
                overlay_workspace(worker, SAMPLES / sample_id / "fixtures" / fixture)
                configure_anta(worker, setup_mode(sample_id))
                grade = verify(worker, sample_id, context_level=level, build_preview=False)
                self.assertEqual(grade["behavior"], passes, grade)
                self.assertEqual(grade["use"], passes, grade)
                if not passes:
                    self.assertTrue(any(name.startswith("Anta elements registered:") for name in grade["steps"]))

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
        levels = sample_contexts(0, "baseline")
        expectations = [json.loads((fixture / "expected.json").read_text()) for fixture in fixtures]
        with ThreadPoolExecutor(max_workers=2) as pool:
            results = []
            for fixture, expected in zip(fixtures, expectations, strict=True):
                sample = fixture.parent.parent
                level = expected.pop("context_level", levels[sample.name])
                prompt = sample / "contexts" / str(level) / "prompt.md" if level else sample / "prompt.md"
                self.assertTrue(prompt.is_file(), f"{fixture} references missing prompt {prompt}")
                results.append(pool.submit(run_fixture, manifest, fixture, level))
            for fixture, expected, result in zip(fixtures, expectations, results, strict=True):
                with self.subTest(sample=fixture.parent.parent.name, case=fixture.name):
                    grade = result.result()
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
                            "The Anta element a-button is not registered.",
                        })
                    if fixture.parent.parent.name == "82-responsive-panel" and fixture.name == "fail":
                        self.assertEqual(set(grade["useFailures"]), {
                            "Expected one Anta project settings panel (a-panel); found 0.",
                            "The Project name field is missing from the Anta project settings panel.",
                            "The Region field is missing from the Anta project settings panel.",
                        })
                    if grade.get("sourceScore") == 0:
                        self.assertTrue(grade.get("sourceFailures"), f"Missing source failure: {fixture}")
                    state = SimpleNamespace(metadata={"verification": grade})
                    verdict = asyncio.run(scorer(state, None)).value["result"]
                    self.assertEqual(verdict, INCORRECT if fixture.name.startswith("fail") else CORRECT)
                    if verdict == INCORRECT:
                        self.assertTrue(grade["failure_explanations"], f"Missing explanation: {fixture}")
