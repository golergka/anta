"""Run the authored Anta benchmark samples in Inspect."""

import json

from inspect_ai import Task, task
from inspect_ai.dataset import Sample
from inspect_ai.scorer import CORRECT, INCORRECT, Score, Scorer, accuracy, mean, scorer
from inspect_ai.viewer import TaskSamplesColumn, TaskSamplesView, ViewerConfig

from grading import SAMPLES, agent_prompt, verify
from workspace import isolated_codex

SAMPLE_ATTRIBUTION = json.loads((SAMPLES / "failure-classes.json").read_text())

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
        "54-guard-unsaved-notes": 20,
        "60-reorder-focus": 20,
        "82-responsive-panel": 20,
        "170-menu-registration": 20,
        "172-disclosure-registration": 20,
        "173-dialog-registration": 20,
        "181-controlled-dialog-request": 21,
        "182-panel-preserves-note": 21,
        "192-select-default-formdata": 20,
        "193-autofocus-rerender": 20,
        "210-feed-metadata-tone": 20,
        "211-controlled-report-tabs": 20,
        "212-scrolling-card-action": 20,
        "240-menu-outside-dismiss": 20,
        "243-menu-trigger-replace": 20,
        "270-expander-route-state": 20,
        "272-tabs-filter-route": 20,
        "275-tabs-home-end": 20,
        "291-theme-warning-banner": 21,
        "295-copy-current-summary": 21,
        "301-tabs-panels": 20,
        "321-queued-notifications": 20,
        "362-dialog-tooltip-escape": 20,
        "364-tabs-panel-link-focus": 20,
        "375-record-undo-notice": 21,
        "376-narrow-long-action": 20,
        "377-two-rich-copies": 20,
    },
    "controls": {
        "02-dismissible-notice": 1,
        "03-initials-avatar": 2,
        "09-input-and-select": 3,
        "10-success-tag": 3,
        "18-activity-list-details": 9,
        "47-card-footer-toggle": 21,
        "130-responsive-save-action": 20,
        "144-toolbar-toggles": 20,
        "175-slider-registration": 20,
        "242-menu-disabled-skip": 20,
        "271-dialog-refocus-draft": 20,
    },
}


@scorer(metrics={"result": [accuracy()], "behavior": [mean()], "use": [mean()], "source": [mean()]})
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
            value={
                "result": INCORRECT if failures else CORRECT,
                "behavior": grade["behaviorScore"],
                "use": float("nan") if grade["use"] is None else int(grade["use"]),
                "source": grade.get("sourceScore", float("nan")),
            },
            answer=", ".join(failures) if failures else "All checks passed",
            explanation=explanation,
        )

    return score


def sample_contexts(context_level: int, cohort: str | None) -> dict[str, int]:
    if context_level < 0:
        raise ValueError("Context level cannot be negative")
    if cohort == "onboarding":
        if context_level:
            raise ValueError("Onboarding samples do not have context levels")
        return {
            sample.name: 0 for sample in sorted(SAMPLES.glob("onboarding-*"))
            if (sample / "prompt.md").is_file()
        }
    if cohort == "existing-project":
        return {
            sample.name: context_level for sample in sorted(SAMPLES.iterdir())
            if not sample.name.startswith("onboarding-") and (sample / "starter" / "src").is_dir()
            and (not context_level or (sample / "contexts" / str(context_level) / "prompt.md").is_file())
        }
    if cohort is not None:
        if context_level:
            raise ValueError("Select a calibrated cohort or a context level")
        if cohort == "baseline":
            calibrated = {**COHORTS["controls"], **COHORTS["reproductions"]}
            contexts = {}
            for sample in sorted(SAMPLES.iterdir()):
                if not sample.is_dir() or sample.name.startswith("onboarding-"):
                    continue
                if sample.name in calibrated:
                    contexts[sample.name] = calibrated[sample.name]
                elif (sample / "prompt.md").is_file():
                    contexts[sample.name] = 0
                else:
                    contexts[sample.name] = max(
                        int(prompt.parent.name) for prompt in sample.glob("contexts/*/prompt.md")
                    )
            return contexts
        if cohort not in COHORTS:
            raise ValueError(f"Unknown cohort {cohort!r}. Choose from {', '.join(COHORTS)}, existing-project, baseline, onboarding.")
        return COHORTS[cohort]
    return {
        sample.name: context_level for sample in sorted(SAMPLES.iterdir())
        if sample.is_dir() and not sample.name.startswith("onboarding-") and not (sample / "starter").is_dir()
    }


@task
def anta_benchmark(
    agent_model: str | None = None,
    context_level: int = 0,
    cohort: str | None = None,
    agent_effort: str | None = None,
    failure_class: str | list[str] | None = None,
):
    if isinstance(failure_class, str):
        failure_class = failure_class.split(",")
    requested = {tag.strip() for tag in failure_class or []}
    known = {
        label for record in SAMPLE_ATTRIBUTION.values() for label in record["failure_classes"]
    }
    if unknown := requested - known:
        invalid = ", ".join(sorted(map(repr, unknown)))
        choices = ", ".join(sorted(known))
        raise ValueError(f"Unknown failure class {invalid}. Choose from {choices}.")
    dataset = []
    for sample_id, level in sample_contexts(context_level, cohort).items():
        sample = SAMPLES / sample_id
        directory = sample / "contexts" / str(level) if level else sample
        if not (directory / "prompt.md").is_file():
            if cohort is not None:
                raise ValueError(f"Missing prompt for {sample_id} at context level {level}")
            continue
        attribution = SAMPLE_ATTRIBUTION[sample_id]
        if not requested.issubset(attribution["failure_classes"]):
            continue
        metadata = dict(attribution)
        if level:
            metadata["context_level"] = level
        dataset.append(Sample(id=sample_id, input=agent_prompt(directory), metadata=metadata))
    if not dataset:
        if requested:
            classes = ", ".join(sorted(requested))
            raise ValueError(
                f"No samples in {cohort or 'the greenfield suite'} at context level {context_level} "
                f"match all requested failure classes: {classes}."
            )
        raise ValueError(f"No samples define context level {context_level}")
    starters = None
    if cohort in ("existing-project", "baseline", "onboarding"):
        starters = {
            sample.id: SAMPLES / sample.id / "starter"
            for sample in dataset if (SAMPLES / sample.id / "starter").is_dir()
        }
    return Task(
        dataset=dataset,
        solver=isolated_codex(
            agent_model, verify, effort=agent_effort, starters=starters,
            onboarding=cohort == "onboarding", timeout=300 if cohort == "onboarding" else 180,
        ),
        scorer=benchmark_result(),
        headline_metric="benchmark_result.result",
        viewer=ViewerConfig(task_samples_view=TaskSamplesView(
            name="Anta benchmark",
            columns=[
                TaskSamplesColumn(id="sampleId"),
                TaskSamplesColumn.score("benchmark_result", "result"),
                TaskSamplesColumn.score("benchmark_result", "behavior"),
                TaskSamplesColumn.score("benchmark_result", "use"),
                TaskSamplesColumn.score("benchmark_result", "source"),
                TaskSamplesColumn(id="sampleStatus"),
            ],
            score_labels={"result": "Result", "behavior": "Behavior", "use": "Anta use", "source": "Source"},
        )),
    )
