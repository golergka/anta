"""Capture submitted source and run trusted graders in the offline worker."""

import json
import os
import subprocess

from source_view import write_source_view
from grade_explanation import explain_grade
from workspace import HERE, docker, load_manifest

CAPTURE_SOURCE = r'''
import json, os
from pathlib import Path
root = Path('/workspace')
files, omitted = {}, []
extensions = {'.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.css', '.html', '.json', '.svg', '.md'}
for base, dirs, names in os.walk(root, followlinks=False):
    dirs[:] = sorted(d for d in dirs if d not in {'node_modules', 'dist', '.git', '.vite'} and not (Path(base) / d).is_symlink())
    for name in sorted(names):
        path = Path(base) / name
        relative = path.relative_to(root).as_posix()
        if path.suffix.lower() not in extensions or name in {'package-lock.json', 'pnpm-lock.yaml'}:
            continue
        try:
            if path.is_symlink() or path.stat().st_size > 1048576:
                raise ValueError('symlink or file too large')
            files[relative] = path.read_text(encoding='utf-8')
        except (OSError, UnicodeError, ValueError):
            omitted.append(relative)
print(json.dumps({'files': files, 'omitted': omitted}))
'''


def capture_source(worker):
    return json.loads(docker("exec", worker, "python", "-c", CAPTURE_SOURCE, timeout=30).stdout)


def grade(worker, script, modules=(), args=(), *, sample_id=None, sample_input=None, baseline=None):
    artifact = HERE / ".build" / "artifacts" / worker
    artifact.mkdir(parents=True)
    # Include unchanged starter files as well as agent edits.
    captured = capture_source(worker)
    changed = None
    removed = []
    if baseline is not None:
        unknown = set(baseline["omitted"]) | set(captured["omitted"])
        changed = sorted(path for path, contents in captured["files"].items()
                         if path not in unknown and baseline["files"].get(path) != contents)
        removed = sorted(path for path in baseline["files"] if path not in captured["files"] and path not in unknown)
    for file, contents in captured["files"].items():
        output = artifact / file
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(contents, encoding="utf-8")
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
    if changed is not None:
        outcome["changed_files"] = changed
        outcome["removed_files"] = removed
    document_path = HERE.parent / "prompts" / f"{sample_id}.md" if sample_id else None
    sample_document = document_path.read_text() if document_path and document_path.is_file() else ""
    commit = load_manifest()["anta_commit"] if sample_document else ""
    document_base = f"https://github.com/golergka/anta/tree/{commit}/benchmarks/agent-usage/prompts/" if commit else ""
    outcome["failure_explanations"] = explain_grade(outcome, sample_document)
    origin = os.environ.get("ANTA_PREVIEW_ORIGIN", "http://127.0.0.1:18765").rstrip("/")
    outcome["source_url"] = f"{origin}/{worker}/source/"
    # Build the actual submitted app before the isolated worker is removed.
    try:
        built = docker("exec", worker, "./node_modules/.bin/vite", "build", "--configLoader", "native", "--base=./", timeout=90, check=False)
        if built.returncode:
            outcome["preview_error"] = (built.stderr or built.stdout)[-2000:]
        else:
            docker("cp", f"{worker}:/workspace/dist", str(artifact / "dist"))
            outcome["preview_url"] = f"{origin}/{worker}/dist/"
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired) as error:
        outcome["preview_error"] = str(error)
    (artifact / "grade.json").write_text(json.dumps(outcome, indent=2) + "\n")
    write_source_view(artifact / "source", captured["files"], captured["omitted"],
                      sample_document=sample_document, agent_prompt=sample_input or "", grade=outcome, document_base=document_base,
                      changed_files=changed, removed_files=removed)
    return outcome


def agent_prompt(file):
    sample = (HERE.parent / "prompts" / file).read_text()
    return sample.split("## Agent prompt\n", 1)[1].split("\n## ", 1)[0].strip()
