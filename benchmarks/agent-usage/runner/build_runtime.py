"""Build the shared benchmark runtime image."""

import json
import shutil
from pathlib import Path
from tempfile import TemporaryDirectory

from workspace import BUILD, HERE, RUNTIME_MANIFEST, docker


def build_runtime():
    BUILD.mkdir(exist_ok=True)
    with TemporaryDirectory(prefix="anta-runtime-", dir=BUILD) as temporary:
        context = Path(temporary)
        shutil.copytree(
            HERE / "starter",
            context / "starter",
            ignore=shutil.ignore_patterns("node_modules", "dist"),
        )
        for file in ("Dockerfile", "bridge.py", "proxy.py", "install_registry.py"):
            shutil.copy2(HERE / file, context)
        image_id = context / "runtime.iid"
        docker(
            "build", "--load", "--tag", "anta-benchmark-runtime:local",
            "--iidfile", str(image_id), temporary,
            timeout=None, capture=False,
        )
        pending = context / "runtime.json"
        pending.write_text(json.dumps({"runtime_image": image_id.read_text().strip()}, indent=2) + "\n")
        pending.replace(RUNTIME_MANIFEST)


if __name__ == "__main__":
    build_runtime()
