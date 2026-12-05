"""Capture submitted source and run trusted graders in the offline worker."""

import json
import math
import os
import subprocess
from urllib.parse import urlparse

from anta_setup_checks import add_setup_route_check
from checkout_package import PACKAGE_FINGERPRINT
from sample_attribution import SAMPLES, setup_mode
from source_view import write_source_view
from grade_explanation import explain_grade
from workspace import HERE, docker, load_manifest

GRADER_MODULES = (
    "browser.mjs", "suite.mjs", "locators.mjs", "tag-tone.mjs", "input-field.mjs",
    "onboarding.mjs", "select-field.mjs", "use-checks.mjs",
    "renderer-probes.mts", "renderer-spy.mts", "server-renderer-spy.mts",
    "prerender-spy.mts", "prerender-spy-preload.mts",
)


CAPTURE_SOURCE = r'''
import json, os
from pathlib import Path
root = Path('/workspace')
files, omitted = {}, []
extensions = {'.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs', '.css', '.html', '.json', '.svg', '.md'}
for base, dirs, names in os.walk(root, followlinks=False):
    dirs[:] = sorted(d for d in dirs if d not in {'node_modules', 'dist', '.git', '.vite', '.next'} and not (Path(base) / d).is_symlink())
    for name in sorted(names):
        path = Path(base) / name
        relative = path.relative_to(root).as_posix()
        if path.suffix.lower() not in extensions or (name in {'package-lock.json', 'pnpm-lock.yaml'} and not os.getenv('ANTA_CAPTURE_LOCKFILE')):
            continue
        try:
            if path.is_symlink() or path.stat().st_size > 1048576:
                raise ValueError('symlink or file too large')
            files[relative] = path.read_text(encoding='utf-8')
        except (OSError, UnicodeError, ValueError):
            omitted.append(relative)
print(json.dumps({'files': files, 'omitted': omitted}))
'''


def validate_outcome(outcome):
    def has_check(value):
        if type(value) is bool:
            return True
        if isinstance(value, dict):
            return bool(value.get("error")) or any(has_check(item) for item in value.values())
        return False

    behavior = outcome.get("behaviorScore")
    if (type(outcome.get("use")) is not bool or type(behavior) not in (int, float)
            or not math.isfinite(behavior) or not 0 <= behavior <= 1
            or not isinstance(outcome.get("steps"), dict) or not has_check(outcome["steps"])):
        raise ValueError("Grader must report separate Anta use and behavior checks")
    failures = outcome.get("useFailures")
    if (not isinstance(failures, list)
            or any(not isinstance(message, str) or not message.strip() for message in failures)
            or (outcome["use"] is False) != bool(failures)):
        raise ValueError("Failed Anta use requires specific failure messages")
    source_score = outcome.get("sourceScore")
    if source_score is not None:
        source_failures = outcome.get("sourceFailures")
        if (not isinstance(source_failures, list)
                or any(not isinstance(message, str) or not message.strip() for message in source_failures)
                or (source_score < 1) != bool(source_failures)):
            raise ValueError("Failed source checks require specific failure messages")


def capture_source(worker, *, include_lockfile=False):
    options = ("--env", "ANTA_CAPTURE_LOCKFILE=1") if include_lockfile else ()
    return json.loads(docker("exec", *options, worker, "python", "-c", CAPTURE_SOURCE, timeout=30).stdout)


def sample_document_base(sample_id):
    """Link sample notes only when this commit is available from the configured remote."""
    root = HERE.parents[2]
    revision = os.environ.get("ANTA_BENCHMARK_REVISION")
    if not revision:
        revision = json.loads(os.environ.get("ANTA_BENCHMARK_RUNNER", "{}")).get("runner_commit")
    if not revision:
        revision = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip()
    remote = subprocess.run(["git", "remote", "get-url", "origin"], cwd=root,
                            capture_output=True, text=True, check=False)
    if remote.returncode:
        return ""
    address = remote.stdout.strip()
    if address.startswith("git@github.com:"):
        path = address.removeprefix("git@github.com:")
    else:
        parsed = urlparse(address)
        if parsed.hostname != "github.com" or parsed.scheme not in {"http", "https", "ssh"}:
            return ""
        path = parsed.path.lstrip("/")
    path = path.removesuffix(".git").strip("/")
    if len(path.split("/")) != 2:
        return ""
    published = subprocess.run(["git", "branch", "-r", "--contains", revision], cwd=root,
                               capture_output=True, text=True, check=False)
    if published.returncode or not any(line.strip().startswith("origin/") for line in published.stdout.splitlines()):
        return ""
    return f"https://github.com/{path}/tree/{revision}/benchmarks/agent-usage/samples/{sample_id}/"


def verify(worker, sample_id, sample_input=None, baseline=None, *, context_level=0, build_preview=True):
    artifact = HERE / ".build" / "artifacts" / worker
    artifact.mkdir(parents=True)
    # Include unchanged starter files as well as agent edits.
    captured = capture_source(worker, include_lockfile=sample_id == "onboarding-install-ci")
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
    grader = SAMPLES / sample_id / "grader.mjs"
    if not grader.is_file() or grader.parent.parent != SAMPLES:
        raise ValueError(f"Unknown sample {sample_id}")
    mode = setup_mode(sample_id)
    runner_dir = f"{directory}/runner"
    sample_dir = f"{directory}/samples/{sample_id}"
    docker("exec", worker, "mkdir", "-p", runner_dir, sample_dir)
    for module in GRADER_MODULES:
        docker("cp", str(HERE / module), f"{worker}:{runner_dir}/{module}")
    docker("cp", str(grader), f"{worker}:{sample_dir}/grader.mjs")
    try:
        result = docker(
            "exec", "--env", f"ANTA_GRADER_CONTEXT_LEVEL={context_level}",
            "--env", f"ANTA_GRADER_SETUP_MODE={mode}",
            worker, "node", f"{sample_dir}/grader.mjs",
            timeout=240 if sample_id.startswith("onboarding-") else 90,
        )
        outcome = json.loads(result.stdout)
        validate_outcome(outcome)
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired, ValueError) as error:
        details = getattr(error, "stderr", None) or str(error)
        raise RuntimeError(f"{sample_id} grader failed: {details}") from error
    if sample_id.startswith("onboarding-"):
        package_path = ("/tmp/anta-install-ci-workspace/node_modules/@antadesign/anta"
                        if sample_id == "onboarding-install-ci" else "/workspace/node_modules/@antadesign/anta")
        fingerprint = docker(
            "exec", worker, "python", "-c", PACKAGE_FINGERPRINT, package_path,
            check=False,
        )
        recorded_manifest = os.getenv("ANTA_BENCHMARK_MANIFEST")
        manifest = json.loads(recorded_manifest) if recorded_manifest else load_manifest()
        expected = manifest["anta_package_tree_sha256"]
        provenance = fingerprint.returncode == 0 and fingerprint.stdout.strip() == expected
        diagnostics = outcome.setdefault("diagnostics", {})
        diagnostics["evaluatedPackageInstalled"] = provenance
        try:
            app = json.loads(captured["files"].get("package.json", "{}"))
            declared = (app.get("dependencies", {}) | app.get("devDependencies", {})).get("@antadesign/anta")
        except (AttributeError, TypeError, ValueError):
            declared = None
        diagnostics["declaredAntaDependency"] = declared
        if not provenance or not declared:
            outcome["use"] = False
            failures = outcome.setdefault("useFailures", [])
            if not provenance:
                failures.append("The installed Anta package does not match the package under evaluation.")
            if not declared:
                failures.append("package.json does not declare an @antadesign/anta dependency.")
    add_setup_route_check(outcome, captured["files"], mode)
    validate_outcome(outcome)
    outcome["artifact"] = str(artifact.relative_to(HERE))
    if changed is not None:
        outcome["changed_files"] = changed
        outcome["removed_files"] = removed
    document_path = SAMPLES / sample_id / "README.md"
    sample_document = document_path.read_text() if document_path.is_file() else ""
    document_base = sample_document_base(sample_id) if sample_document else ""
    outcome["failure_explanations"] = explain_grade(outcome, sample_document)
    origin = os.environ.get("ANTA_PREVIEW_ORIGIN", "http://127.0.0.1:18765").rstrip("/")
    outcome["source_url"] = f"{origin}/{worker}/source/"
    # Static preview hosting can serve Vite output. Next.js requires a server.
    if build_preview and sample_id != "onboarding-settings":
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


def agent_prompt(directory):
    return (directory / "prompt.md").read_text().strip()
