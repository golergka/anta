"""Check that context and cohort selection only select prompts."""

import unittest
from unittest.mock import patch

import suite


class SuiteSelection(unittest.TestCase):
    def test_cohort_selects_each_prompt(self):
        cohorts = {"example": {"04-card-regions": 2, "08-labeled-divider": 0}}
        with patch.object(suite, "COHORTS", cohorts), patch.object(
            suite, "isolated_codex", wraps=suite.isolated_codex
        ) as solver:
            task = suite.anta_benchmark(cohort="example", agent_effort="low")

        card, divider = task.dataset
        card_context = suite.SAMPLES / card.id / "contexts" / "2"
        self.assertEqual(card.input, (card_context / "prompt.md").read_text().strip())
        self.assertEqual(card.metadata, {"context_level": 2})
        self.assertEqual(divider.input, suite.agent_prompt(suite.SAMPLES / divider.id))
        self.assertEqual(divider.metadata, {})
        solver.assert_called_once_with(
            None, suite.verify, effort="low", starters=None, onboarding=False, timeout=180,
        )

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

    def test_existing_project_context_keeps_its_starter(self):
        with patch.object(suite, "isolated_codex", wraps=suite.isolated_codex) as solver:
            task = suite.anta_benchmark(cohort="existing-project", context_level=1)

        self.assertTrue(task.dataset)
        for sample in task.dataset:
            directory = suite.SAMPLES / sample.id
            self.assertEqual(sample.input, suite.agent_prompt(directory / "contexts" / "1"))
            self.assertEqual(solver.call_args.kwargs["starters"][sample.id], directory / "starter")
            self.assertEqual(sample.metadata, {"context_level": 1})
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
