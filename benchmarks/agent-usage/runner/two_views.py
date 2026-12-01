"""Run and score the first authored benchmark sample."""

import json

from inspect_ai import Task, task
from inspect_ai.dataset import Sample
from inspect_ai.scorer import Score, mean, scorer

from grading import SAMPLES, agent_prompt, verify
from workspace import isolated_codex


@scorer(metrics={"use": [mean()], "behavior": [mean()]})
def two_views_score():
    async def score(state, target):
        grade = state.metadata["verification"]
        return Score(
            value={"use": int(grade["use"]), "behavior": grade["behaviorScore"]},
            explanation=json.dumps(grade, indent=2),
        )

    return score


@task
def two_views(agent_model: str | None = None):
    return Task(
        dataset=[Sample(id="01-two-views", input=agent_prompt(SAMPLES / "01-two-views"))],
        solver=isolated_codex(agent_model, verify),
        scorer=two_views_score(),
    )
