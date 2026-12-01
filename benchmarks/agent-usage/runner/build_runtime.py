"""Build the shared benchmark runtime images."""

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
        for file in ("Dockerfile", "bridge.py", "proxy.py"):
            shutil.copy2(HERE / file, context)
        images = {}
        for target in ("worker", "controller"):
            image_id = context / f"{target}.iid"
            docker(
                "build", "--load", "--target", target,
                "--tag", f"anta-benchmark-runtime:{target}",
                "--iidfile", str(image_id), temporary,
                timeout=None, capture=False,
            )
            images[f"{target}_image"] = image_id.read_text().strip()
        pending = context / "runtime.json"
        pending.write_text(json.dumps(images, indent=2) + "\n")
        pending.replace(RUNTIME_MANIFEST)


if __name__ == "__main__":
    build_runtime()
