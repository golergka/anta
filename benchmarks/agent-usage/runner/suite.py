"""Run the authored Anta benchmark samples in Inspect."""

from inspect_ai import Task, task
from inspect_ai.dataset import Sample
from inspect_ai.scorer import CORRECT, INCORRECT, Score, Scorer, accuracy, mean, scorer
from inspect_ai.viewer import TaskSamplesColumn, TaskSamplesView, ViewerConfig

from grading import agent_prompt, grade
from workspace import HERE, isolated_codex

MODULES = ("grade-02-04.mjs", "grade-05-07.mjs", "grade-08-10.mjs")


def verify(worker, sample_id, sample_input=None, baseline=None):
    if sample_id == "01-two-views":
        return grade(worker, "two_views.mjs", sample_id=sample_id, sample_input=sample_input, baseline=baseline)
    module = MODULES[(int(sample_id[:2]) - 2) // 3]
    return grade(worker, "suite.mjs", (module,), (sample_id, module), sample_id=sample_id, sample_input=sample_input, baseline=baseline)


@scorer(metrics={"use": [mean()], "behavior": [mean()], "source": [mean()]})
def suite_score():
    async def score(state, target):
        grade = state.metadata["verification"]
        values = {
            "behavior": grade["behaviorScore"],
            "use": float("nan") if grade["use"] is None else int(grade["use"]),
            "source": grade.get("sourceScore", float("nan")),
        }
        return Score(value=values, explanation="Metric breakdown. See the benchmark result above for details.")

    return score


@scorer(metrics=[accuracy()])
def benchmark_result() -> Scorer:
    async def score(state, target) -> Score:
        grade = state.metadata["verification"]
        failures = []
        if grade["behaviorScore"] != 1:
            failures.append("behavior")
        if grade["use"] is False:
            failures.append("Anta use")
        if grade.get("sourceScore", 1) != 1:
            failures.append("source")
        details = grade.get("failure_explanations", [])
        explanation = "\n\n".join(details) if details else (f"Failed checks in {', '.join(failures)}." if failures else "All applicable checks passed.")
        if grade.get("preview_url"):
            explanation += f"\n\n[Open interactive app]({grade['preview_url']})"
        elif grade.get("preview_error"):
            explanation += "\n\nApp preview build failed: " + grade["preview_error"]
        if grade.get("source_url"):
            explanation += f"\n\n[Browse submitted source]({grade['source_url']})"
        return Score(
            value=INCORRECT if failures else CORRECT,
            answer=", ".join(failures) if failures else "All checks passed",
            explanation=explanation,
        )

    return score


@task
def anta_benchmark(agent_model: str | None = None, context_level: int = 0):
    if context_level < 0:
        raise ValueError("Context level cannot be negative")
    prompts = sorted((HERE.parent / "prompts").glob("[0-9][0-9]-*.md"))
    starter = None
    if context_level:
        starters = {
            prompt.stem: HERE / "contexts" / prompt.stem / str(context_level)
            for prompt in prompts
        }
        dataset = [
            Sample(id=sample_id, input=(path / "prompt.md").read_text().strip(), metadata={"context_level": context_level})
            for sample_id, path in starters.items()
            if (path / "prompt.md").is_file()
        ]
        if not dataset:
            raise ValueError(f"No benchmark prompts define context level {context_level}")
        starter = starters.__getitem__
    else:
        dataset = [Sample(id=prompt.stem, input=agent_prompt(prompt.name)) for prompt in prompts]
    return Task(
        dataset=dataset,
        solver=isolated_codex(agent_model, verify, starter=starter),
        scorer=[benchmark_result(), suite_score()],
        viewer=ViewerConfig(task_samples_view=TaskSamplesView(
            name="Anta benchmark",
            columns=[
                TaskSamplesColumn(id="sampleId"),
                TaskSamplesColumn.score("benchmark_result"),
                TaskSamplesColumn.score("suite_score", "behavior"),
                TaskSamplesColumn.score("suite_score", "use"),
                TaskSamplesColumn.score("suite_score", "source"),
                TaskSamplesColumn(id="sampleStatus"),
            ],
            score_labels={"benchmark_result": "Result", "behavior": "Behavior", "use": "Anta use", "source": "Source"},
        )),
    )
