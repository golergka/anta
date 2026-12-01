"""Build and package Anta on the host for offline benchmark workers."""

import argparse
import hashlib
import json
import shutil
import subprocess
import tarfile
from pathlib import Path
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
BUILD = HERE / ".build"


def prepare(source_root=ROOT):
    commit = subprocess.check_output(
        ["git", "rev-parse", "HEAD"], cwd=source_root, text=True
    ).strip()
    dirty = bool(subprocess.check_output(["git", "status", "--porcelain"], cwd=source_root))
    subprocess.run(["pnpm", "run", "build"], cwd=source_root, check=True)
    BUILD.mkdir(exist_ok=True)
    with TemporaryDirectory(prefix="anta-preparation-", dir=BUILD) as temporary:
        staging = Path(temporary)
        packed = subprocess.check_output(
            [
                "npm", "pack", "--ignore-scripts", "--json", "--pack-destination", temporary,
            ],
            cwd=source_root,
            text=True,
        )
        tarball = staging / json.loads(packed)[0]["filename"]
        with tarball.open("rb") as stream:
            package_digest = hashlib.file_digest(stream, "sha256").hexdigest()
        snapshot = staging / "snapshot"
        snapshot.mkdir()
        with tarfile.open(tarball) as archive:
            archive.extractall(snapshot, filter="data")
        package = json.loads((snapshot / "package" / "package.json").read_text())
        template = HERE / "starter"
        runtime = json.loads((template / "package.json").read_text())
        missing = {
            name: version for name, version in package.get("dependencies", {}).items()
            if runtime["dependencies"].get(name) != version
        }
        if missing:
            raise RuntimeError(f"Update the runtime dependency pins and lockfile for {missing}")

        source = snapshot / "source"
        shutil.copytree(source_root / "src", source)
        starter = snapshot / "starter"
        starter.mkdir()
        tarball.rename(starter / ".anta.tgz")
        manifests = [starter / name for name in ("package.json", "package-lock.json")]
        for path in manifests:
            shutil.copyfile(template / path.name, path)
        subprocess.run(
            [
                "npm", "install", "--save-prod", "--package-lock-only",
                "--offline", "--ignore-scripts", "--no-audit", "--no-fund", "./.anta.tgz",
            ],
            cwd=starter,
            check=True,
        )
        digest = hashlib.sha256(package_digest.encode())
        for path in [*manifests, *sorted(source.rglob("*"))]:
            if path.is_file():
                digest.update(path.relative_to(snapshot).as_posix().encode() + b"\0")
                with path.open("rb") as stream:
                    digest.update(hashlib.file_digest(stream, "sha256").digest())
        artifact = BUILD / "packages" / digest.hexdigest()
        artifact.parent.mkdir(exist_ok=True)
        try:
            snapshot.rename(artifact)
        except OSError:
            if not artifact.is_dir():
                raise

        manifest = {
            "anta_artifact": str(artifact.relative_to(BUILD)),
            "anta_commit": commit,
            "dirty_checkout": dirty,
            "anta_tarball_sha256": package_digest,
        }
        pending = staging / "package.json"
        pending.write_text(json.dumps(manifest, indent=2) + "\n")
        pending.replace(BUILD / "package.json")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-root", type=Path, default=ROOT, help="Anta checkout to build")
    prepare(parser.parse_args().source_root.resolve())
