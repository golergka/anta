"""Publish one Inspect log and its viewer to a Hugging Face Static Space."""

import argparse
import hashlib
import json
import os
import re
import shutil
from pathlib import Path
from tempfile import TemporaryDirectory

from dotenv import load_dotenv
from huggingface_hub import CommitOperationAdd, HfApi, get_token
from huggingface_hub.errors import HfHubHTTPError
from inspect_ai.event import InfoEvent
from inspect_ai.log import bundle_log_dir, read_eval_log, read_eval_log_sample_summaries, write_eval_log

from sample_attribution import SAMPLE_ATTRIBUTION


def prepare_viewer(viewer: Path) -> None:
    index = viewer / "index.html"
    html = index.read_text()
    for directive in ("font-src", "connect-src"):
        html = html.replace(f"{directive} 'self';", f"{directive} 'self' https://*.cdn.hf.co;", 1)
    shutil.copyfile(Path(__file__).with_name("hf-viewer.js"), viewer / "hf-viewer.js")
    index.write_text(html.replace("</head>", '<script src="./hf-viewer.js"></script>\n</head>', 1))

    # Inspect's task listing contains the metric name (e.g. "mean"), without
    # the score key. Use the actual headline to label old and new runs.
    logs = viewer / "logs"
    listing = json.loads((logs / "listing.json").read_text())
    names = {}
    scores = {}
    failure_classes = {}
    for filename, entry in listing.items():
        header = read_eval_log(logs / filename, header_only=True)
        run_name = (header.eval.metadata or {}).get("run_name")
        if isinstance(run_name, str) and run_name.strip():
            names[filename] = run_name
        if header.eval.task != "anta_benchmark":
            continue
        groups = {}
        for sample in read_eval_log_sample_summaries(logs / filename):
            classes = sample.metadata.get("failure_classes")
            if classes is None:
                classes = SAMPLE_ATTRIBUTION.get(sample.id, {}).get("failure_classes", [])
            for failure_class in classes:
                groups.setdefault(failure_class, []).append([sample.id, sample.epoch])
        if groups:
            failure_classes[filename] = {key: sorted(groups[key]) for key in sorted(groups)}
        if not entry.get("primary_metric"):
            continue
        results = header.results
        if results and results.headline and results.headline.scorer == "benchmark_result":
            label = {"behavior": "Behavior", "result": "Full pass"}.get(results.headline.score)
            if label:
                scores[filename] = {"label": label, "value": entry["primary_metric"]["value"]}
    (viewer / "run-names.json").write_text(json.dumps(names))
    (viewer / "score-headlines.json").write_text(json.dumps(scores))
    (viewer / "sample-topics.json").write_text(json.dumps(failure_classes))


def refresh_index(api: HfApi, space_id: str) -> None:
    """Publish an Inspect index of every run in a consistent Space revision."""
    for attempt in range(3):
        revision = api.space_info(space_id).sha
        paths = api.list_repo_files(space_id, repo_type="space", revision=revision)
        runs = [path for path in paths if re.fullmatch(r"runs/[0-9a-f]{64}/logs/run\.(eval|json)", path)]
        if not runs:
            raise ValueError("The Space has no published runs to index.")
        with TemporaryDirectory() as temp_dir:
            staging = Path(temp_dir)
            logs = staging / "logs"
            logs.mkdir()
            for path in runs:
                name = path.split("/")[1] + Path(path).suffix
                downloaded = api.hf_hub_download(space_id, path, repo_type="space", revision=revision)
                shutil.copyfile(downloaded, logs / name)
            viewer = staging / "viewer"
            bundle_log_dir(log_dir=str(logs), output_dir=str(viewer))
            prepare_viewer(viewer)
            operations = [
                CommitOperationAdd(path_in_repo=str(path.relative_to(viewer)), path_or_fileobj=str(path))
                for path in viewer.rglob("*") if path.is_file()
            ]
            try:
                api.create_commit(repo_id=space_id, repo_type="space", operations=operations,
                                  commit_message="Update Inspect run index", parent_commit=revision)
                return
            except HfHubHTTPError as error:
                if error.response.status_code not in (409, 412) or attempt == 2:
                    raise


def stage_session(sample, records: Path, sessions: Path, base_url: str) -> None:
    """Include a captured session and link it from the sample result."""
    artifacts = sample.metadata.get("artifacts", {})
    if not isinstance(artifacts, dict) or "session" not in artifacts:
        return
    directory = sample.metadata.get("record_directory")
    if (not isinstance(directory, str) or not re.fullmatch(r"trial-[a-zA-Z0-9_-]+", directory)
            or artifacts["session"] != "session.jsonl"):
        raise ValueError(f"Invalid Codex session record for {sample.id}")
    source = (records / directory / "session.jsonl").resolve()
    if source.parent.parent != records.resolve() or not source.is_file():
        raise ValueError(f"Missing Codex session file for {sample.id}: {directory}")
    target = sessions / directory / "session.jsonl"
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, target)
    url = f"{base_url}/sessions/{directory}/session.jsonl"
    sample.metadata["codex_session_url"] = url
    link = f"[Download original Codex session]({url})"
    for score in (sample.scores or {}).values():
        if link not in (score.explanation or ""):
            score.explanation = ((score.explanation or "").rstrip() + "\n\n" + link).lstrip()
    for event in sample.events or []:
        if event.event == "score" and link not in (event.score.explanation or ""):
            event.score.explanation = ((event.score.explanation or "").rstrip() + "\n\n" + link).lstrip()
    if sample.events is None:
        sample.events = []
    sample.events.append(InfoEvent(source="Codex session", data=link))


def publish(log: Path, api: HfApi, space_id: str, *, include_sessions: bool = True) -> str:
    header = read_eval_log(str(log), header_only=True)
    if header.status == "started":
        raise ValueError("Wait for the Inspect run to finish before you publish it.")

    space = api.space_info(space_id)
    if space.sdk != "static" or not space.host or space.private:
        raise ValueError(f"Use a public Hugging Face Static HTML Space for {space_id}.")

    with TemporaryDirectory() as temp_dir:
        staging = Path(temp_dir)
        logs = staging / "logs"
        logs.mkdir()
        snapshot = logs / f"run{log.suffix}"
        with log.open("rb") as file:
            run_id = hashlib.file_digest(file, "sha256").hexdigest()

        destination = f"runs/{run_id}"
        record = read_eval_log(str(log), resolve_attachments=True)
        apps = staging / "apps"
        sources = staging / "sources"
        sessions = staging / "sessions"
        for sample in record.samples or []:
            if include_sessions:
                stage_session(sample, Path(__file__).parent / "agent-runs", sessions,
                              f"{space.host.rstrip('/')}/{destination}")
            verification = sample.metadata.get("verification", {})
            artifact = verification.get("artifact")
            if not artifact or not (verification.get("preview_url") or verification.get("source_url")):
                continue
            source = (Path(__file__).parent / artifact).resolve()
            root = (Path(__file__).parent / ".build" / "artifacts").resolve()
            if source.parent != root:
                raise ValueError(f"Invalid artifact for {sample.id}: {artifact}")
            for key, directory, target, prefix in (
                ("preview_url", "dist", apps, "apps"),
                ("source_url", "source", sources, "sources"),
            ):
                old_url = verification.get(key)
                if not old_url:
                    continue
                if not (source / directory / "index.html").is_file():
                    raise ValueError(f"Missing {directory} for {sample.id}: {artifact}")
                shutil.copytree(source / directory, target / source.name)
                new_url = f"{space.host.rstrip('/')}/{destination}/{prefix}/{source.name}/index.html"
                verification[key] = new_url
                for score in (sample.scores or {}).values():
                    if score.explanation:
                        score.explanation = score.explanation.replace(old_url, new_url)
                for event in sample.events or []:
                    if event.event == "score" and event.score.explanation:
                        event.score.explanation = event.score.explanation.replace(old_url, new_url)
        write_eval_log(record, str(snapshot))
        viewer = staging / "viewer"
        bundle_log_dir(log_dir=str(logs), output_dir=str(viewer))
        if apps.exists():
            shutil.copytree(apps, viewer / "apps")
        if sources.exists():
            shutil.copytree(sources, viewer / "sources")
        if sessions.exists():
            shutil.copytree(sessions, viewer / "sessions")
        if not (viewer / "logs" / snapshot.name).is_file():
            raise ValueError(f"Inspect did not include {log.name} in the viewer bundle.")

        prepare_viewer(viewer)

        api.upload_folder(
            repo_id=space_id,
            repo_type="space",
            folder_path=viewer,
            path_in_repo=destination,
            commit_message=f"Publish Inspect run {run_id[:12]}",
        )

    refresh_index(api, space_id)
    return f"{space.host.rstrip('/')}/{destination}/index.html"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("log", type=Path, nargs="?", help="Path to one finished Inspect log.")
    parser.add_argument("--refresh-index", action="store_true", help="Rebuild the index of published runs.")
    parser.add_argument("--include-sessions", dest="include_sessions", action="store_true", default=True,
                        help="Publish original Codex sessions with the run (default).")
    parser.add_argument("--exclude-sessions", dest="include_sessions", action="store_false",
                        help="Do not publish original Codex sessions.")
    args = parser.parse_args()

    load_dotenv(Path(__file__).with_name(".env"))
    space_id = os.getenv("ANTA_HF_SPACE")
    if not space_id:
        parser.error("Set ANTA_HF_SPACE to the Space ID (owner/name).")
    token = get_token()
    if not token:
        parser.error("Set HF_TOKEN in the runner .env or sign in with hf auth login.")
    if args.refresh_index:
        if args.log:
            parser.error("Use --refresh-index on its own.")
        api = HfApi(token=token)
        space = api.space_info(space_id)
        if space.sdk != "static" or not space.host or space.private:
            raise ValueError(f"Use a public Hugging Face Static HTML Space for {space_id}.")
        refresh_index(api, space_id)
        print(f"{space.host.rstrip('/')}/index.html")
        return
    if not args.log or not args.log.is_file() or args.log.suffix not in {".eval", ".json"}:
        parser.error("Supply one Inspect .eval or .json file.")

    print(publish(args.log, HfApi(token=token), space_id, include_sessions=args.include_sessions))


if __name__ == "__main__":
    main()
