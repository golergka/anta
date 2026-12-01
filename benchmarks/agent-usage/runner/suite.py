"""Run the authored Anta benchmark samples in Inspect."""

import json

from inspect_ai import Task, task
from inspect_ai.dataset import Sample
from inspect_ai.scorer import CORRECT, INCORRECT, Score, Scorer, accuracy, mean, scorer
from inspect_ai.viewer import TaskSamplesColumn, TaskSamplesView, ViewerConfig

from grading import SAMPLES, agent_prompt, verify
from workspace import isolated_codex

COHORTS = {
    "reproductions": {
        "04-card-regions": 2,
        "05-card-action": 1,
        "06-closable-tabs": 2,
        "07-row-alignment": 5,
        "08-labeled-divider": 0,
        "15-folder-disclosure": 9,
        "19-service-filter-tabs": 9,
        "40-responsive-card": 20,
        "41-reviewable-banner": 20,
        "82-responsive-panel": 20,
    },
    "controls": {
        "02-dismissible-notice": 1,
        "03-initials-avatar": 2,
        "09-input-and-select": 3,
        "10-success-tag": 3,
        "18-activity-list-details": 9,
        "144-toolbar-toggles": 20,
    },
}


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


def sample_contexts(context_level: int, cohort: str | None) -> dict[str, int]:
    if context_level < 0:
        raise ValueError("Context level cannot be negative")
    if cohort is not None:
        if context_level:
            raise ValueError("Select a cohort or a context level")
        if cohort not in COHORTS:
            raise ValueError(f"Unknown cohort {cohort!r}. Choose from {', '.join(COHORTS)}.")
        return COHORTS[cohort]
    return {sample.name: context_level for sample in sorted(SAMPLES.iterdir()) if sample.is_dir()}


@task
def anta_benchmark(
    agent_model: str | None = None,
    context_level: int = 0,
    cohort: str | None = None,
    agent_effort: str | None = None,
):
    dataset = []
    for sample_id, level in sample_contexts(context_level, cohort).items():
        sample = SAMPLES / sample_id
        directory = sample / "contexts" / str(level) if level else sample
        if not (directory / "prompt.md").is_file():
            if cohort is not None:
                raise ValueError(f"Missing prompt for {sample_id} at context level {level}")
            continue
        metadata = {"context_level": level} if level else {}
        dataset.append(Sample(id=sample_id, input=agent_prompt(directory), metadata=metadata))
    if not dataset:
        raise ValueError(f"No samples define context level {context_level}")
    return Task(
        dataset=dataset,
        solver=isolated_codex(agent_model, verify, effort=agent_effort),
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
