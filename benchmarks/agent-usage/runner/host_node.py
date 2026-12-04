"""Use the repository's Node release for host-side benchmark commands."""

import subprocess
from functools import cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]


def pinned_pnpm():
    version = (ROOT / ".node-version").read_text().strip()
    # pnpm accepts release/X.Y.Z and fetches that distribution even when
    # its own Node process already has the same version.
    return ["pnpm", f"--config.use-node-version=release/{version}"]


@cache
def pinned_node():
    return Path(subprocess.check_output(
        [*pinned_pnpm(), "--silent", "node", "-p", "process.execPath"],
        cwd=ROOT,
        text=True,
    ).strip())


def bundled_npm():
    node = pinned_node()
    npm = node.parent.parent / "lib" / "node_modules" / "npm" / "bin" / "npm-cli.js"
    if not npm.is_file():
        raise RuntimeError(f"The pnpm-managed Node release has no bundled npm at {npm}.")
    return [node, npm]
