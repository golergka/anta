import tempfile
import unittest
import inspect
from pathlib import Path
from types import SimpleNamespace

from inspect_ai.event import ScoreEvent
from inspect_ai.scorer import Score

from publish import publish, stage_session


class PublishSessionTest(unittest.TestCase):
    def test_normal_publishing_includes_sessions(self):
        self.assertTrue(inspect.signature(publish).parameters["include_sessions"].default)

    def test_copies_original_and_links_sample_and_score_event(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            record = root / "records" / "trial-first"
            record.mkdir(parents=True)
            content = b'{"original":"session"}\n'
            (record / "session.jsonl").write_bytes(content)
            score = Score(value="C", explanation="Passed.")
            event = ScoreEvent(score=Score(value="C", explanation="Passed."))
            sample = SimpleNamespace(id="a", metadata={"record_directory": "trial-first",
                "artifacts": {"session": "session.jsonl"}}, scores={"result": score}, events=[event])
            stage_session(sample, root / "records", root / "sessions", "https://example.com/run")
            self.assertEqual((root / "sessions/trial-first/session.jsonl").read_bytes(), content)
            url = "https://example.com/run/sessions/trial-first/session.jsonl"
            self.assertEqual(sample.metadata["codex_session_url"], url)
            self.assertIn(url, score.explanation)
            self.assertIn(url, event.score.explanation)
            self.assertEqual(sample.events[-1].source, "Codex session")

    def test_missing_and_invalid_session_are_not_silently_published(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            sample = SimpleNamespace(id="a", metadata={"record_directory": "trial-missing",
                "artifacts": {"session": "session.jsonl"}}, scores={}, events=[])
            with self.assertRaisesRegex(ValueError, "Missing Codex session"):
                stage_session(sample, root, root / "sessions", "https://example.com")
            sample.metadata["record_directory"] = "../outside"
            with self.assertRaisesRegex(ValueError, "Invalid Codex session"):
                stage_session(sample, root, root / "sessions", "https://example.com")

    def test_old_logs_without_session_are_supported(self):
        sample = SimpleNamespace(id="a", metadata={"artifacts": {"events": "codex.jsonl"}}, scores={}, events=[])
        with tempfile.TemporaryDirectory() as directory:
            stage_session(sample, Path(directory), Path(directory) / "sessions", "https://example.com")
        self.assertEqual(sample.events, [])


if __name__ == "__main__":
    unittest.main()
