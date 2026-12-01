"""Publish one Inspect log and its viewer to a Hugging Face Static Space."""

import argparse
import hashlib
import os
import shutil
from pathlib import Path
from tempfile import TemporaryDirectory

from dotenv import load_dotenv
from huggingface_hub import HfApi, get_token
from inspect_ai.log import bundle_log_dir, read_eval_log, write_eval_log


def publish(log: Path, api: HfApi, space_id: str) -> str:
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
        for sample in record.samples or []:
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
        if not (viewer / "logs" / snapshot.name).is_file():
            raise ValueError(f"Inspect did not include {log.name} in the viewer bundle.")

        index = viewer / "index.html"
        html = index.read_text()
        # Static Spaces redirect font files and larger logs to the Hugging Face CDN.
        for directive in ("font-src", "connect-src"):
            html = html.replace(f"{directive} 'self';", f"{directive} 'self' https://*.cdn.hf.co;", 1)
        if snapshot.suffix == ".eval":
            shutil.copyfile(Path(__file__).with_name("hf-viewer.js"), viewer / "hf-viewer.js")
            html = html.replace("</head>", '<script src="./hf-viewer.js"></script>\n</head>', 1)
        index.write_text(html)

        api.upload_folder(
            repo_id=space_id,
            repo_type="space",
            folder_path=viewer,
            path_in_repo=destination,
            commit_message=f"Publish Inspect run {run_id[:12]}",
        )

    return f"{space.host.rstrip('/')}/{destination}/index.html"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("log", type=Path, help="Path to one finished Inspect log.")
    args = parser.parse_args()

    load_dotenv(Path(__file__).with_name(".env"))
    space_id = os.getenv("ANTA_HF_SPACE")
    if not space_id:
        parser.error("Set ANTA_HF_SPACE to the Space ID (owner/name).")
    token = get_token()
    if not token:
        parser.error("Set HF_TOKEN in the runner .env or sign in with hf auth login.")
    if not args.log.is_file() or args.log.suffix not in {".eval", ".json"}:
        parser.error("Supply one Inspect .eval or .json file.")

    print(publish(args.log, HfApi(token=token), space_id))


if __name__ == "__main__":
    main()
