"""Failure classes and Anta setup policy by benchmark sample."""

import json

from pathlib import Path


SAMPLES = Path(__file__).resolve().parent.parent / "samples"
SAMPLE_ATTRIBUTION = json.loads((SAMPLES / "failure-classes.json").read_text())


def setup_mode(sample_id: str) -> str:
    sample = SAMPLE_ATTRIBUTION.get(sample_id)
    if sample is None:
        return "agent-managed"
    if "setup" in sample:
        return sample["setup"]
    if sample_id.startswith("onboarding-") or "package-integration" in sample["failure_classes"]:
        return "agent-managed"
    return "preconfigured"
