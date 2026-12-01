"""Print the evidence needed to review a batch of Inspect samples."""

import argparse
import json
from pathlib import Path

from inspect_ai.log import read_eval_log


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("logs", type=Path, nargs="+")
    args = parser.parse_args()
    for path in args.logs:
        log = read_eval_log(path)
        for sample in log.samples or []:
            metadata = sample.metadata
            grade = metadata.get("verification", {})
            result = (sample.scores or {}).get("benchmark_result")
            verdict = result.value if result else None
            if isinstance(verdict, dict):
                verdict = verdict.get("result")
            artifact = grade.get("artifact")
            if not artifact and metadata.get("worker"):
                captured = Path(".build", "artifacts", metadata["worker"])
                if (Path(__file__).resolve().parent / captured).is_dir():
                    artifact = str(captured)
            print(json.dumps({
                "sample": sample.id,
                "context": metadata.get("context_level", 0),
                "epoch": sample.epoch,
                "model": metadata.get("model") or getattr(sample.output, "model", None),
                "anta_commit": metadata.get("anta_commit"),
                "log": path.name,
                "log_status": log.status,
                "result": verdict,
                "error": sample.error.message if sample.error else None,
                "behavior": grade.get("behaviorScore"),
                "use": grade.get("use"),
                "source": grade.get("sourceScore"),
                "failed_checks": [name for name, passed in grade.get("steps", {}).items() if passed is not True],
                "diagnostics": grade.get("diagnostics"),
                "artifact": artifact,
            }))


if __name__ == "__main__":
    main()
