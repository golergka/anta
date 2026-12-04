import json
import subprocess
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from inspect_ai.event import ToolEvent

from checkout_package import PACKAGE_FINGERPRINT
from documentation_exposure import documentation_exposure, exposure_summary

DOC = "docs/install-config.md"
INSTALLED = f"node_modules/@antadesign/anta/{DOC}"
GUIDANCE = "Call configure() with Preact's factory before rendering the app."
TARGET = {"path": DOC, "heading": "Preact without compat"}


def command(id, result, *, args=f"sed -n '1,5p' {INSTALLED}", source="original Codex session"):
    return ToolEvent(
        id=id, uuid=id, function="exec" if source else "command_execution", arguments={"input": args},
        metadata={"source": source, "source_file": "session.jsonl" if source else "codex.jsonl"},
        result=result,
    )


class DocumentationExposure(unittest.TestCase):
    def setUp(self):
        temporary = TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.package = Path(temporary.name)
        (self.package / "package.json").write_text(json.dumps({"version": "0.3.39"}))
        (self.package / "docs").mkdir()
        (self.package / DOC).write_text(
            "# Installation guide\n\nInstall Anta from your npm registry.\n\n"
            "## Preact without compat\n\n"
            f"{GUIDANCE}\n\n## React\n\nUse the full bundle in a client app.\n",
        )
        self.digest = subprocess.check_output(
            [sys.executable, "-c", PACKAGE_FINGERPRINT, str(self.package)], text=True,
        ).strip()

    def match(self, *events, targets=(TARGET,)):
        return documentation_exposure(self.package, self.digest, events, targets)

    def test_one_verified_search_line_is_a_section_excerpt(self):
        data = self.match(command("rg", f"{INSTALLED}:7:{GUIDANCE}", args=f"rg -n configure {INSTALLED}"))
        self.assertEqual(data["sections"], [{**TARGET, "status": "body_excerpt", "line_ranges": [[7, 7]]}])
        self.assertEqual(data["pages"][DOC], [
            {"event_id": "rg", "kind": "numbered_line", "line_ranges": [[7, 7]]},
        ])
        self.assertIn("lines 7", exposure_summary(data))

    def test_listing_and_stale_numbered_line_are_not_evidence(self):
        data = self.match(command("ls", f"{INSTALLED}\n{INSTALLED}:6:{GUIDANCE}"))
        self.assertEqual(data["pages"], {})
        self.assertEqual(data["sections"][0]["status"], "not_observed")

    def test_original_output_takes_precedence_over_normalized_command(self):
        data = self.match(
            command("native", GUIDANCE, source=None),
            command("model", "# Installation guide\n\nInstall Anta from your npm registry."),
        )
        self.assertEqual(data["pages"][DOC][0]["event_id"], "model")
        self.assertEqual(data["sections"][0]["status"], "not_observed")

    def test_heading_does_not_imply_body_and_sibling_text_does_not_count(self):
        data = self.match(command("sed", "## Preact without compat\n## React\n\nUse the full bundle in a client app."))
        self.assertEqual(data["sections"][0]["status"], "heading_only")

    def test_missing_attachment_and_digest_mismatch_are_unknown(self):
        data = self.match(command("missing", "attachment://missing"))
        self.assertEqual(data["sections"][0]["status"], "unknown")
        data = self.match(command("native", GUIDANCE, source=None))
        self.assertEqual(data["sections"][0]["status"], "unknown")
        data = documentation_exposure(self.package, "wrong", [command("sed", GUIDANCE)], [TARGET])
        self.assertEqual(data["pages"], {})
        self.assertEqual(data["sections"][0]["status"], "unknown")

    def test_same_excerpt_from_two_commands_keeps_first_event(self):
        data = self.match(command("first", GUIDANCE), command("second", GUIDANCE))
        self.assertEqual([record["event_id"] for record in data["pages"][DOC]], ["first"])

    def test_changed_heading_is_unknown(self):
        data = self.match(command("sed", GUIDANCE), targets=[{**TARGET, "heading": "Former heading"}])
        self.assertEqual(data["sections"][0]["status"], "unknown")
