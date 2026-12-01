"""Check which fixture files can enter a grader test worker."""

import tarfile
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from workspace import overlay_workspace


class StarterFiles(unittest.TestCase):
    def test_only_app_source_is_sent(self):
        with TemporaryDirectory() as temporary:
            fixture = Path(temporary)
            (fixture / "src").mkdir()
            (fixture / "src" / "App.tsx").write_text("export const App = () => null")
            (fixture / "prompt.md").write_text("sample instructions")
            (fixture / "expected.json").write_text("{}")
            (fixture / "review.md").write_text("private grading notes")

            def check_archive(*args, stdin, **kwargs):
                with tarfile.open(fileobj=stdin) as archive:
                    self.assertEqual(archive.getnames(), ["src/App.tsx"])

            with patch("workspace.subprocess.run", side_effect=check_archive) as send:
                overlay_workspace("test-worker", fixture)
                send.assert_called_once()

            (fixture / "src" / "private.ts").symlink_to(fixture / "review.md")
            with self.assertRaises(ValueError), patch("workspace.subprocess.run") as send:
                overlay_workspace("test-worker", fixture)
            send.assert_not_called()
