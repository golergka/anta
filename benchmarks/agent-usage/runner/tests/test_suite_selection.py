"""Check that context and cohort selection only select prompts."""

import re
import unittest
from unittest.mock import patch

import suite
from topics import SAMPLE_TOPICS


class SuiteSelection(unittest.TestCase):
    def test_cohort_selects_each_prompt(self):
        cohorts = {"example": {"04-card-regions": 2, "01-two-views": 0}}
        with patch.object(suite, "COHORTS", cohorts), patch.object(
            suite, "isolated_codex", wraps=suite.isolated_codex
        ) as solver:
            task = suite.anta_benchmark(cohort="example", agent_effort="low")

        card, tabs = task.dataset
        card_context = suite.SAMPLES / card.id / "contexts" / "2"
        self.assertEqual(card.input, (card_context / "prompt.md").read_text().strip())
        self.assertEqual(card.metadata["context_level"], 2)
        self.assertEqual(card.metadata["failure_classes"], ["component-contract"])
        self.assertEqual(card.metadata["topic"], "Cards & responsive layouts")
        self.assertEqual(tabs.input, suite.agent_prompt(suite.SAMPLES / tabs.id))
        self.assertNotIn("context_level", tabs.metadata)
        self.assertEqual(tabs.metadata["failure_classes"], ["component-choice"])
        self.assertTrue(tabs.metadata["application_behavior"])
        self.assertEqual(tabs.metadata["topic"], "Navigation & views")
        solver.assert_called_once_with(
            None, suite.verify, effort="low", starters=None, onboarding=False, timeout=180,
        )

    def test_failure_class_catalog_covers_each_runnable_sample(self):
        self.assertEqual(set(suite.SAMPLE_ATTRIBUTION), {
            directory.name for directory in suite.SAMPLES.iterdir() if directory.is_dir()
        })
        for sample_id, record in suite.SAMPLE_ATTRIBUTION.items():
            with self.subTest(sample_id=sample_id):
                classes = record["failure_classes"]
                self.assertIsInstance(record["application_behavior"], bool)
                self.assertTrue(classes, "Every sample must test Anta use")
                self.assertLessEqual(
                    set(classes), {"component-choice", "package-integration", "component-contract"},
                )
                self.assertEqual(classes, sorted(set(classes)))

    def test_topic_catalog_assigns_each_runnable_sample_once(self):
        assigned = [sample for samples in SAMPLE_TOPICS.values() for sample in samples]
        self.assertCountEqual(assigned, list(suite.SAMPLE_ATTRIBUTION))
        for topic, samples in SAMPLE_TOPICS.items():
            self.assertTrue(topic and samples)
            self.assertEqual(samples, sorted(samples))

    def test_failure_class_filter_intersects_classes_and_cohort(self):
        baseline = suite.anta_benchmark(cohort="baseline")
        expected = [
            sample for sample in baseline.dataset
            if {"package-integration", "component-contract"}.issubset(sample.metadata["failure_classes"])
        ]
        self.assertTrue(expected)
        self.assertLess(len(expected), len(baseline.dataset))
        for selection in ("package-integration, component-contract", ["package-integration", "component-contract"]):
            with self.subTest(selection=selection):
                selected = suite.anta_benchmark(cohort="baseline", failure_class=selection)
                self.assertEqual(list(selected.dataset), expected)

    def test_failure_class_filter_rejects_unknown_and_empty_matches(self):
        with self.assertRaisesRegex(ValueError, "Unknown failure class.*unknown"):
            suite.anta_benchmark(failure_class="unknown")
        with self.assertRaisesRegex(ValueError, "No samples.*package-integration"):
            suite.anta_benchmark(failure_class="package-integration")

    def test_existing_project_starters_require_the_explicit_cohort(self):
        greenfield = suite.anta_benchmark()
        with patch.object(suite, "isolated_codex", wraps=suite.isolated_codex) as solver:
            existing = suite.anta_benchmark(cohort="existing-project")

        starters = solver.call_args.kwargs["starters"]
        self.assertTrue(starters)
        self.assertEqual(set(starters), {sample.id for sample in existing.dataset})
        self.assertFalse(set(starters) & {sample.id for sample in greenfield.dataset})
        self.assertTrue(all((starter / "src").is_dir() for starter in starters.values()))

    def test_context_directories_only_contain_prompts(self):
        for context in suite.SAMPLES.glob("*/contexts/*"):
            with self.subTest(context=context):
                self.assertEqual({path.name for path in context.iterdir()}, {"prompt.md"})

    def test_sample_layout_and_reference_links(self):
        for sample in sorted(path for path in suite.SAMPLES.iterdir() if path.is_dir()):
            with self.subTest(sample=sample):
                readme = (sample / "README.md").read_text()
                self.assertTrue((sample / "grader.mjs").is_file())
                prompts = sorted(sample.glob("contexts/*/prompt.md"))
                if (sample / "prompt.md").is_file():
                    prompts.append(sample / "prompt.md")
                self.assertTrue(prompts)
                for prompt in prompts:
                    self.assertNotRegex(prompt.read_text(), r"(?i)\banta\b|@antadesign/|<a-[a-z]")
                for label, outcome in (("failure", "fail"), ("pass", "pass")):
                    self.assertTrue((sample / "fixtures" / outcome / "expected.json").is_file())
                    link = re.search(
                        rf"\[Reference {label}\]\((fixtures/{outcome}(?:-[a-z0-9-]+)?)/?\)",
                        readme,
                    )
                    self.assertIsNotNone(link, f"Missing reference {label} link")
                    self.assertTrue((sample / link[1] / "expected.json").is_file())
                if (sample / "starter" / "src").is_dir():
                    self.assertTrue((sample / "starter" / "project.json").is_file())

    def test_existing_project_context_keeps_its_starter(self):
        with patch.object(suite, "isolated_codex", wraps=suite.isolated_codex) as solver:
            task = suite.anta_benchmark(cohort="existing-project", context_level=1)

        self.assertTrue(task.dataset)
        for sample in task.dataset:
            directory = suite.SAMPLES / sample.id
            self.assertEqual(sample.input, suite.agent_prompt(directory / "contexts" / "1"))
            self.assertEqual(solver.call_args.kwargs["starters"][sample.id], directory / "starter")
            self.assertEqual(sample.metadata["context_level"], 1)
            self.assertTrue(sample.metadata["failure_classes"] or sample.metadata["application_behavior"])
        greenfield_ids = {sample.id for sample in suite.anta_benchmark(context_level=1).dataset}
        self.assertFalse(greenfield_ids & {sample.id for sample in task.dataset})

    def test_cohort_rejects_a_global_context(self):
        with self.assertRaisesRegex(ValueError, "Select a calibrated cohort or a context level"):
            suite.anta_benchmark(context_level=2, cohort="reproductions")

    def test_baseline_selects_one_prompt_per_sample_and_uses_its_starter(self):
        with patch.object(suite, "isolated_codex", wraps=suite.isolated_codex) as solver:
            task = suite.anta_benchmark(cohort="baseline")

        ids = [sample.id for sample in task.dataset]
        self.assertEqual(ids, sorted(
            path.name for path in suite.SAMPLES.iterdir()
            if path.is_dir() and not path.name.startswith("onboarding-")
        ))
        starters = solver.call_args.kwargs["starters"]
        self.assertEqual(set(starters), {
            sample_id for sample_id in ids if (suite.SAMPLES / sample_id / "starter" / "src").is_dir()
        })
        contexts = {sample.id: sample.metadata.get("context_level", 0) for sample in task.dataset}
        self.assertEqual(contexts["04-card-regions"], suite.COHORTS["reproductions"]["04-card-regions"])
        self.assertEqual(contexts["24-start-time-js"], 0)
