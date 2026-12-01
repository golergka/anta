"""Capture submitted source and run trusted graders in the offline worker."""

import json
import re
import subprocess

from workspace import HERE, docker


SAMPLES = HERE.parent / "samples"


def verify(worker, sample_id):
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
    directory = docker("exec", worker, "mktemp", "-d").stdout.strip()
    grader = SAMPLES / sample_id / "grader.mjs"
    if not grader.is_file() or grader.parent.parent != SAMPLES:
        raise ValueError(f"Unknown sample {sample_id}")
    runner_dir = f"{directory}/runner"
    sample_dir = f"{directory}/samples/{sample_id}"
    docker("exec", worker, "mkdir", "-p", runner_dir, sample_dir)
    for module in ("browser.mjs", "suite.mjs", "locators.mjs", "tag-tone.mjs", "input-field.mjs"):
        docker("cp", str(HERE / module), f"{worker}:{runner_dir}/{module}")
    docker("cp", str(grader), f"{worker}:{sample_dir}/grader.mjs")
    try:
        result = docker("exec", worker, "node", f"{sample_dir}/grader.mjs", timeout=90)
        outcome = json.loads(result.stdout)
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired, ValueError) as error:
        details = getattr(error, "stderr", None) or str(error)
        raise RuntimeError(f"{sample_id} grader failed: {details}") from error
    outcome["artifact"] = str(artifact.relative_to(HERE))
    (artifact / "grade.json").write_text(json.dumps(outcome, indent=2) + "\n")
    return outcome


BRIEFS = {
    "benchmark": "Build this interface with the installed Anta design system. Its documentation and source are available locally.",
    "exploration": (
        "Follow the installed Anta docs. Use its built-in components and resources wherever "
        "appropriate, without inventing a competing design system."
    ),
}


def task_brief(prompt, brief="benchmark"):
    return BRIEFS[brief] + "\n\n" + prompt


def agent_prompt(directory, brief="benchmark"):
    return task_brief((directory / "prompt.md").read_text().strip(), brief)
