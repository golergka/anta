"""Copy the active checkout’s Anta package and source for offline workers."""

import hashlib
import json
import shutil
import subprocess
import sys
import tarfile
from pathlib import Path
from tempfile import TemporaryDirectory

from host_node import ROOT, bundled_npm, pinned_pnpm

HERE = Path(__file__).resolve().parent
BUILD = HERE / ".build"


def check_package(archive):
    published_paths = {"dist", "docs", "package.json", "readme.md", "license.md",
                       "notices.md", "theme-antithesis-license.md"}
    for member in archive.getmembers():
        parts = Path(member.name).parts
        if (len(parts) < 2 or parts[0] != "package" or parts[1].lower() not in published_paths
                or any(part.lower() in {"benchmark", "benchmarks", ".git", ".."} for part in parts)
                or not (member.isfile() or member.isdir())):
            raise ValueError(f"Unexpected file in the Anta package: {member.name}")


PACKAGE_FINGERPRINT = """
import hashlib
from pathlib import Path
import sys

digest = hashlib.sha256()
package = Path(sys.argv[1])
if not (package / "package.json").is_file():
    sys.exit(1)
for path in sorted(package.rglob("*")):
    relative = path.relative_to(package)
    if "node_modules" not in relative.parts and path.is_file():
        digest.update(relative.as_posix().encode() + b"\\0")
        with path.open("rb") as stream:
            digest.update(hashlib.file_digest(stream, "sha256").digest())
print(digest.hexdigest())
"""


def copy_checkout_package():
    source_root = ROOT
    npm = bundled_npm()
    pnpm = pinned_pnpm()
    commit = subprocess.check_output(
        ["git", "rev-parse", "HEAD"], cwd=source_root, text=True
    ).strip()
    dirty = bool(subprocess.check_output(["git", "status", "--porcelain"], cwd=source_root))
    # The package's tracked docs belong to the checkout. Build only the dist
    # files, from an empty output directory, so the copy uses those exact docs.
    dist = source_root / "dist"
    if dist.exists():
        shutil.rmtree(dist)
    for target in ("build:js", "build:css", "build:bundle", "build:types"):
        subprocess.run([*pnpm, "run", target], cwd=source_root, stdout=sys.stderr, check=True)
    BUILD.mkdir(exist_ok=True)
    with TemporaryDirectory(prefix="anta-preparation-", dir=BUILD) as temporary:
        staging = Path(temporary)
        packed = subprocess.check_output(
            [
                *npm, "pack", "--ignore-scripts", "--json", "--pack-destination", temporary,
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
            check_package(archive)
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
        shutil.copytree(source_root / "src", source, symlinks=True)
        for path in source.rglob("*"):
            if path.is_symlink() or path.name.lower() in {"benchmark", "benchmarks", ".git"}:
                raise ValueError(f"Unexpected path in the Anta source snapshot: {path.relative_to(source)}")
        starter = snapshot / "starter"
        starter.mkdir()
        tarball.rename(starter / ".anta.tgz")
        manifests = [starter / name for name in ("package.json", "package-lock.json")]
        for path in manifests:
            shutil.copyfile(template / path.name, path)
        subprocess.run(
            [
                *npm, "install", "--save-prod", "--package-lock-only",
                "--prefer-offline", "--ignore-scripts", "--no-audit", "--no-fund", "./.anta.tgz",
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
            "anta_version": package["version"],
            "anta_package_tree_sha256": subprocess.check_output(
                [sys.executable, "-c", PACKAGE_FINGERPRINT, str(artifact / "package")],
                text=True,
            ).strip(),
        }
        pending = staging / "package.json"
        pending.write_text(json.dumps(manifest, indent=2) + "\n")
        pending.replace(BUILD / "package.json")
