"""Failure classes and app-owned behavior by benchmark sample."""

import json

from grading import SAMPLES


SAMPLE_ATTRIBUTION = json.loads((SAMPLES / "failure-classes.json").read_text())
