"""Run and score the first authored benchmark sample."""

import json
import re
import subprocess
from pathlib import Path

from inspect_ai import Task, task
from inspect_ai.dataset import Sample
from inspect_ai.scorer import Score, mean, scorer

from workspace import HERE, docker, isolated_codex


def verify(worker):
    artifact = HERE / ".build" / "artifacts" / worker
    artifact.mkdir(parents=True)
    # Keep submitted source before the worker is removed.
    changes = docker("diff", worker).stdout.splitlines()
    files = {"src/App.tsx"}
    files.update(
        change.split("/workspace/", 1)[1]
        for change in changes
        if re.fullmatch(
            r"[AC] /workspace/(?:(?:src/|public/).+\.(?:[cm]?[jt]sx?|css|html|json|svg)"
            r"|index\.html|package\.json|vite\.config\.[cm]?[jt]s)",
            change,
        )
    )
    for file in sorted(files):
        source = docker(
            "exec", worker, "sh", "-c", 'test -f "$1" && head -c 1048576 "$1"',
            "capture", f"/workspace/{file}", check=False,
        )
        if source.returncode == 0:
            output = artifact / file
            output.parent.mkdir(parents=True, exist_ok=True)
            output.write_text(source.stdout)
    command = [
        "docker", "exec", "-i", worker, "node", "--input-type=module",
    ]
    try:
        result = subprocess.run(
            command, input=(HERE / "two_views.mjs").read_text(), text=True,
            capture_output=True, timeout=90, check=True,
        )
        outcome = json.loads(result.stdout)
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired, ValueError) as error:
        details = getattr(error, "stderr", None) or str(error)
        raise RuntimeError(f"Two views grader failed: {details}") from error
    outcome["artifact"] = str(artifact.relative_to(HERE))
    (artifact / "grade.json").write_text(json.dumps(outcome, indent=2) + "\n")
    return outcome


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
    sample = (HERE.parent / "prompts" / "01-two-views.md").read_text()
    prompt = sample.split("## Agent prompt\n", 1)[1].split("\n## ", 1)[0].strip()
    return Task(
        dataset=[Sample(id="01-two-views", input=prompt)],
        solver=isolated_codex(agent_model, verify),
        scorer=two_views_score(),
    )
