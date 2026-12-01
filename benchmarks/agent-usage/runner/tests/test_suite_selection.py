"""Check the selection of samples that use different starter contexts."""

import unittest
from unittest.mock import patch

import suite


class SuiteSelection(unittest.TestCase):
    def test_cohort_selects_each_prompt_and_only_contextual_starters(self):
        cohorts = {"example": {"04-card-regions": 2, "08-labeled-divider": 0}}
        with patch.object(suite, "COHORTS", cohorts), patch.object(
            suite, "isolated_codex", wraps=suite.isolated_codex
        ) as solver:
            task = suite.anta_benchmark(cohort="example")

        card, divider = task.dataset
        card_context = suite.SAMPLES / card.id / "contexts" / "2"
        self.assertEqual(card.input, suite.agent_prompt(card_context))
        self.assertEqual(card.metadata, {"context_level": 2})
        self.assertEqual(divider.input, suite.agent_prompt(suite.SAMPLES / divider.id))
        self.assertEqual(divider.metadata, {})
        starter = solver.call_args.kwargs["starter"]
        self.assertEqual(starter(card.id), card_context)
        self.assertIsNone(starter(divider.id))

    def test_cohort_rejects_a_global_context(self):
        with self.assertRaisesRegex(ValueError, "Select a cohort or a context level"):
            suite.anta_benchmark(context_level=2, cohort="reproductions")
