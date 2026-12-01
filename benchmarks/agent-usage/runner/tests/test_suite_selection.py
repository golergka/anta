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
        solver.assert_called_once_with(None, suite.verify, effort="low")

    def test_context_directories_only_contain_prompts(self):
        for context in suite.SAMPLES.glob("*/contexts/*"):
            with self.subTest(context=context):
                self.assertEqual({path.name for path in context.iterdir()}, {"prompt.md"})

    def test_cohort_rejects_a_global_context(self):
        with self.assertRaisesRegex(ValueError, "Select a cohort or a context level"):
            suite.anta_benchmark(context_level=2, cohort="reproductions")
