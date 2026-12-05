import tempfile
import unittest
from pathlib import Path

from source_view import write_source_view
from grade_explanation import explain_grade


class SourceViewTest(unittest.TestCase):
    def test_reports_blocked_check_with_its_failed_prerequisite(self):
        grade = {
            "use": True,
            "behaviorScore": 0,
            "steps": {"Focus item": False, "Activate item": False},
            "diagnostics": {"blockedChecks": {"Activate item": "Focus item"}},
        }
        self.assertEqual(explain_grade(grade), [
            "Behavior check failed: Focus item.",
            "Behavior check blocked: Activate item. Prerequisite failed: Focus item.",
        ])
        with tempfile.TemporaryDirectory() as temp:
            write_source_view(Path(temp), {}, [], grade=grade)
            page = (Path(temp) / "index.html").read_text()
            self.assertIn("Activate item — prerequisite: Focus item</td><td>Blocked", page)

    def test_highlights_source_without_executing_html(self):
        with tempfile.TemporaryDirectory() as temp:
            output = Path(temp)
            write_source_view(output, {
                "src/App.tsx": 'const html = "<script>alert(1)</script>"\n',
                "src/style.css": "body { color: red }\n",
            }, ["src/large.ts"])
            page = (output / "index.html").read_text()
            self.assertIn('href="#file-0">src/App.tsx', page)
            self.assertIn('href="#file-1">src/style.css', page)
            self.assertIn('class="highlight"', page)
            self.assertNotIn('<script>alert(1)</script>', page)
            self.assertIn("src/large.ts", page)

    def test_context_and_failed_checks_are_readable(self):
        document = '# Sample\n\n## Scoring\n\n- **Use.** Use Anta Tabs.\n\n[Fixture](../runner/tests/fixtures/a)\n'
        grade = {"use": False, "behaviorScore": 0.5,
                 "steps": {"initial": {"text": False, "selection": True}, "click B": {"error": "not found"}},
                 "sourceScore": 0, "diagnostics": {"visibleEventEcho": True}, "browserErrors": ["Runtime error"]}
        reasons = explain_grade(grade, document)
        self.assertTrue(any("Use Anta Tabs" in reason for reason in reasons))
        self.assertTrue(any("initial: only One must be visible" in reason for reason in reasons))
        self.assertTrue(any("click B: check could not complete (not found)" in reason for reason in reasons))
        self.assertTrue(any("source requirement" in reason for reason in reasons))
        with tempfile.TemporaryDirectory() as temp:
            write_source_view(Path(temp), {}, [], sample_document=document,
                              agent_prompt="<script>bad</script>", grade=grade,
                              document_base="https://example.com/repo/prompts/")
            page = (Path(temp) / "index.html").read_text()
            self.assertIn("<summary>Sample document</summary>", page)
            self.assertIn("<summary>Grader result · Failed</summary>", page)
            self.assertIn("Behavior: 50% · Anta use: failed · Source: 0%", page)
            self.assertIn("Behavior check failed: initial: only One must be visible.", page)
            self.assertIn("<summary>Individual checks</summary>", page)
            self.assertIn("<td>Failed</td>", page)
            self.assertIn("<td>Passed</td>", page)
            self.assertIn("click B — not found", page)
            self.assertIn("<summary>Grader observations</summary>", page)
            self.assertIn("Runtime error", page)
            self.assertNotIn("Full grader data", page)
            self.assertNotIn("<script>bad</script>", page)
            self.assertIn('href="https://example.com/repo/runner/tests/fixtures/a"', page)

    def test_missing_and_flat_checks_have_explanations(self):
        self.assertIn("choice offers A and B", explain_grade({"behaviorScore": 0, "steps": {"choice offers A and B": False}})[0])
        self.assertIn("did not identify", explain_grade({"behaviorScore": 0, "steps": {}})[0])
        interrupted = {
            "behaviorScore": 0,
            "steps": {"Initial state": True},
            "diagnostics": {"interactionError": "locator.click timed out waiting for Save"},
        }
        self.assertIn("timed out waiting for Save", explain_grade(interrupted)[0])
        self.assertEqual(explain_grade({"use": None, "behaviorScore": 1}), [])
        reasons = explain_grade({"use": False, "behaviorScore": 0, "controlsError": "missing",
                                 "steps": {"Controls are available": {"error": "missing"}}})
        self.assertEqual(sum("missing" in reason for reason in reasons), 1)

    def test_passing_use_score_is_visible(self):
        with tempfile.TemporaryDirectory() as temp:
            output = Path(temp)
            write_source_view(output, {}, [], grade={"use": True, "behaviorScore": 1, "steps": {"visible": True}})
            self.assertIn("Behavior: 100% · Anta use: passed", (output / "index.html").read_text())

    def test_shared_failures_appear_with_rubric_failures(self):
        grade = {
            "use": False,
            "behaviorScore": 0.25,
            "steps": {
                "Enter activates Duplicate": False,
                "Anta elements registered: a-menu, a-menu-item": False,
                "Anta component styles loaded: a-menu": False,
                "No uncaught browser errors: Error: bad handler": False,
            },
        }
        reasons = explain_grade(grade, '## Scoring\n- **Use.** Use Anta Menu.\n')
        self.assertTrue(any('Use Anta Menu' in reason for reason in reasons))
        for check in grade['steps']:
            self.assertIn(f'Behavior check failed: {check}.', reasons)
        with tempfile.TemporaryDirectory() as temp:
            write_source_view(Path(temp), {}, [], grade=grade)
            page = (Path(temp) / 'index.html').read_text()
            for check in grade['steps']:
                self.assertIn(f'Behavior check failed: {check}.', page)

    def test_preconfigured_setup_diagnostic_is_not_repeated(self):
        check = "Anta elements registered: a-menu"
        reasons = explain_grade({
            "use": False,
            "behaviorScore": 0.5,
            "steps": {"Open menu": True, check: False},
            "useFailures": [f"Anta setup check failed: {check}."],
            "diagnostics": {"antaSetupFailures": [check]},
        })
        self.assertEqual(reasons, [
            f"Anta setup check failed: {check}.",
            f"Behavior check failed: {check}.",
        ])

    def test_reports_all_authored_use_failures(self):
        reasons = explain_grade({"use": False, "behaviorScore": 1, "useFailures": [
            "The menu is missing.", "The button is not registered.",
        ]})
        self.assertEqual(reasons, ["The menu is missing.", "The button is not registered."])

    def test_wrapped_scoring_requirement_is_not_truncated(self):
        document = (
            "## Scoring\n\n"
            "- **Use.** Both question titles must be in visible, registered\n"
            "  disclosures from the installed Anta package.\n"
            "- **Behavior.** Each answer opens.\n"
        )
        reasons = explain_grade({"use": False, "behaviorScore": 1}, document)
        self.assertEqual(reasons, [
            "Required Anta usage was not detected. Expected: Both question titles must be in visible, registered disclosures from the installed Anta package."
        ])

    def test_shared_setup_does_not_repeat_an_authored_failure(self):
        reasons = explain_grade({
            "use": False, "behaviorScore": 1,
            "useFailures": ["The Anta element a-button is not registered."],
            "diagnostics": {"antaSetupFailures": ["Anta elements registered: a-button"]},
        })
        self.assertEqual(reasons, ["The Anta element a-button is not registered."])

    def test_reports_use_and_source_failures_together(self):
        reasons = explain_grade({"use": False, "behaviorScore": 1, "sourceScore": 0,
                                 "useFailures": ["The menu is missing."],
                                 "sourceFailures": ["The trigger was not replaced.", "The menu was remounted."]})
        self.assertEqual(reasons, ["The menu is missing.", "The trigger was not replaced.", "The menu was remounted."])

    def test_changed_files_are_separate_from_unchanged_files(self):
        with tempfile.TemporaryDirectory() as temp:
            write_source_view(Path(temp), {"src/App.tsx": "changed", "tsconfig.json": "unchanged"}, [],
                              changed_files=["src/App.tsx"], removed_files=["src/old.ts"])
            page = (Path(temp) / "index.html").read_text()
            self.assertIn('aria-label="Agent-changed files"', page)
            self.assertIn('Other project files (1)', page)
            self.assertLess(page.index('Other project files (1)'), page.index('<h2>tsconfig.json</h2>'))
            self.assertIn('<li>src/old.ts</li>', page)


if __name__ == "__main__":
    unittest.main()
