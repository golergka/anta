import asyncio
import unittest
from types import SimpleNamespace

from suite import benchmark_result, suite_score
from two_views import two_views_score


class ScoringDisplayTest(unittest.TestCase):
    def test_one_explanation_and_separate_metrics(self):
        grade = {"use": False, "behaviorScore": 1, "failure_explanations": ["Anta Tabs were not detected."],
                 "preview_url": "https://example.com/app", "source_url": "https://example.com/source"}
        state = SimpleNamespace(metadata={"verification": grade})
        verdict = asyncio.run(benchmark_result()(state, None))
        metrics = asyncio.run(suite_score()(state, None))
        standalone = asyncio.run(two_views_score()(state, None))
        self.assertIn("Anta Tabs were not detected.", verdict.explanation)
        self.assertIn("Browse submitted source", verdict.explanation)
        self.assertEqual(metrics.explanation, "Metric breakdown. See the benchmark result above for details.")
        self.assertEqual(metrics.value["behavior"], 1)
        self.assertNotIn('"behaviorScore"', standalone.explanation)


if __name__ == "__main__":
    unittest.main()
