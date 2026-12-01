"""Capture submitted source and run trusted graders in the offline worker."""

import json
import re
import subprocess

from workspace import HERE, docker


def grade(worker, script, modules=(), args=()):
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
    for module in {script, "browser.mjs", *modules}:
        docker("cp", str(HERE / module), f"{worker}:{directory}/{module}")
    try:
        result = docker("exec", worker, "node", f"{directory}/{script}", *args, timeout=90)
        outcome = json.loads(result.stdout)
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired, ValueError) as error:
        details = getattr(error, "stderr", None) or str(error)
        raise RuntimeError(f"{script} failed: {details}") from error
    outcome["artifact"] = str(artifact.relative_to(HERE))
    (artifact / "grade.json").write_text(json.dumps(outcome, indent=2) + "\n")
    return outcome


def task_brief(prompt):
    return "Build this interface with the installed Anta design system. Its documentation and source are available locally.\n\n" + prompt


def agent_prompt(file):
    sample = (HERE.parent / "prompts" / file).read_text()
    return task_brief(sample.split("## Agent prompt\n", 1)[1].split("\n## ", 1)[0].strip())
