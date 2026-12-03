"""Product topics for the runnable benchmark samples."""

import json

from grading import SAMPLES


SAMPLE_TOPICS = json.loads((SAMPLES / "topics.json").read_text())
TOPIC_BY_SAMPLE = {
    sample_id: topic
    for topic, sample_ids in SAMPLE_TOPICS.items()
    for sample_id in sample_ids
}
