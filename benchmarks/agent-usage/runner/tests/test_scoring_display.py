import asyncio
import json
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace

from publish import prepare_viewer
from suite import anta_benchmark, benchmark_result
from two_views import two_views_score
from grade_explanation import explain_grade
from inspect_ai import Task, eval
from inspect_ai.dataset import Sample
from inspect_ai.log import bundle_log_dir, read_eval_log
from inspect_ai.solver import solver


class ScoringDisplayTest(unittest.TestCase):
    def test_missing_use_never_passes(self):
        state = SimpleNamespace(metadata={"verification": {"use": None, "behaviorScore": 1}})
        score = asyncio.run(benchmark_result()(state, None))
        self.assertEqual(score.value["result"], "I")
        self.assertEqual(score.value["use"], 0)

    def test_shared_and_sample_errors_appear_in_score(self):
        grade = {
            "use": False, "behaviorScore": 0.25,
            "steps": {"Open menu": False, "Anta elements registered: a-menu": False,
                      "Anta component styles loaded: a-menu": False},
        }
        grade["failure_explanations"] = explain_grade(grade, '## Scoring\n- **Use.** Use Anta Menu.\n')
        score = asyncio.run(benchmark_result()(SimpleNamespace(metadata={"verification": grade}), None))
        for expected in ("Use Anta Menu", "Open menu", "Anta elements registered: a-menu",
                         "Anta component styles loaded: a-menu"):
            self.assertIn(expected, score.explanation)

    def test_one_explanation_and_separate_metrics(self):
        grade = {"use": False, "behaviorScore": 1, "failure_explanations": ["Anta Tabs were not detected."],
                 "preview_url": "https://example.com/app", "source_url": "https://example.com/source"}
        state = SimpleNamespace(metadata={"verification": grade})
        verdict = asyncio.run(benchmark_result()(state, None))
        standalone = asyncio.run(two_views_score()(state, None))
        self.assertIn("Anta Tabs were not detected.", verdict.explanation)
        self.assertIn("Browse submitted source", verdict.explanation)
        self.assertEqual(verdict.value["result"], "I")
        self.assertEqual(verdict.value["behavior"], 1)
        self.assertEqual(verdict.value["use"], 0)
        self.assertNotIn('"behaviorScore"', standalone.explanation)

    def test_one_score_preserves_metric_aggregation(self):
        navigation = "01-two-views"
        status = "10-success-tag"

        @solver
        def populate():
            async def solve(state, generate):
                state.metadata["verification"] = {
                    "behaviorScore": 0.5 if state.sample_id == navigation else 1,
                    "use": state.sample_id == status,
                    "sourceScore": float("nan") if state.sample_id == navigation else 1,
                }
                return state
            return solve

        with tempfile.TemporaryDirectory() as directory:
            logs = Path(directory) / "logs"
            viewer = Path(directory) / "viewer"
            benchmark = anta_benchmark(cohort="baseline")
            task = Task(name="anta_benchmark",
                        dataset=[Sample(id=navigation, input="a", metadata={"failure_classes": ["historical-class"]}),
                                 Sample(id=status, input="b")],
                        solver=populate(), scorer=benchmark_result(),
                        headline_metric=benchmark.headline_metric, viewer=benchmark.viewer)
            log = eval(task, model="mockllm/model", log_dir=str(logs), display="none",
                       metadata={"run_name": "Baseline run"}, tags=["experiment"])[0]
            self.assertEqual(log.status, "success")
            scores = {item.name: item for item in log.results.scores}
            self.assertEqual(scores["result"].metrics["accuracy"].value, 0.5)
            self.assertEqual(log.results.headline.score, "behavior")
            self.assertEqual(log.results.headline.metric, "mean")
            self.assertEqual(scores["behavior"].metrics["mean"].value, 0.75)
            self.assertEqual(scores["use"].scored_samples, 2)
            self.assertEqual(scores["use"].metrics["mean"].value, 0.5)
            self.assertEqual(scores["source"].scored_samples, 1)
            self.assertTrue(all(len(sample.scores) == 1 for sample in log.samples))
            self.assertTrue(all(sum(event.event == "score" for event in sample.events) == 1 for sample in log.samples))
            bundle_log_dir(log_dir=str(logs), output_dir=str(viewer))
            prepare_viewer(viewer)
            names = json.loads((viewer / "run-names.json").read_text())
            (filename, name), = names.items()
            self.assertEqual(name, "Baseline run")
            bundled_log = read_eval_log(viewer / "logs" / filename, header_only=True)
            self.assertEqual(bundled_log.tags, ["experiment"])
            self.assertEqual(bundled_log.eval.task, "anta_benchmark")
            headlines = json.loads((viewer / "score-headlines.json").read_text())
            self.assertEqual(list(headlines.values()), [{"label": "Behavior", "value": 0.75}])
            topics = json.loads((viewer / "sample-topics.json").read_text())
            self.assertEqual(list(topics.values()), [{
                "component-choice": [[status, 1]],
                "component-contract": [[status, 1]],
                "historical-class": [[navigation, 1]],
            }])


if __name__ == "__main__":
    unittest.main()
