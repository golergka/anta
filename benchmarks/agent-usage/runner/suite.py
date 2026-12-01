"""Run the authored Anta benchmark samples in Inspect."""

import json

from inspect_ai import Task, task
from inspect_ai.dataset import Sample
from inspect_ai.scorer import CORRECT, INCORRECT, Score, Scorer, accuracy, mean, scorer
from inspect_ai.viewer import TaskSamplesColumn, TaskSamplesView, ViewerConfig

from grading import BRIEFS, SAMPLES, agent_prompt, verify
from workspace import isolated_codex

@scorer(metrics={"use": [mean()], "behavior": [mean()], "source": [mean()]})
def suite_score():
    async def score(state, target):
        grade = state.metadata["verification"]
        values = {
            "behavior": grade["behaviorScore"],
            "use": float("nan") if grade["use"] is None else int(grade["use"]),
            "source": grade.get("sourceScore", float("nan")),
        }
        return Score(value=values, explanation=json.dumps(grade, indent=2))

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
        explanation = f"Failed checks in {', '.join(failures)}." if failures else "All applicable checks passed."
        return Score(
            value=INCORRECT if failures else CORRECT,
            answer=", ".join(failures) if failures else "All checks passed",
            explanation=explanation,
        )

    return score


@task
def anta_benchmark(agent_model: str | None = None, context_level: int = 0, brief: str = "benchmark"):
    if context_level < 0:
        raise ValueError("Context level cannot be negative")
    if brief not in BRIEFS:
        raise ValueError(f"Unknown Anta brief {brief!r}. Expected one of: {', '.join(BRIEFS)}")
    dataset = []
    directories = {}
    for sample in sorted(SAMPLES.iterdir()):
        if not sample.is_dir():
            continue
        directory = sample / "contexts" / str(context_level) if context_level else sample
        if not (directory / "prompt.md").is_file():
            continue
        directories[sample.name] = directory
        metadata = {"context_level": context_level} if context_level else {}
        if brief != "benchmark":
            metadata["brief"] = brief
        dataset.append(Sample(id=sample.name, input=agent_prompt(directory, brief), metadata=metadata))
    if not dataset:
        raise ValueError(f"No samples define context level {context_level}")
    starter = directories.__getitem__ if context_level else None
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
