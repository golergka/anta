"""Check the shared structure and local links of benchmark sample descriptions."""

from pathlib import Path
import re
import unittest


SAMPLES = Path(__file__).resolve().parents[2] / "samples"
HEADINGS = [
    "Purpose",
    "Scoring",
    "Expected failure",
    "Ideal implementation",
    "Origin",
    "Grader reference cases",
]


class SampleDescriptions(unittest.TestCase):
    def test_headings_and_links(self):
        samples = sorted(path.parent for path in SAMPLES.glob("*/grader.mjs"))
        self.assertTrue(samples)
        for sample in samples:
            with self.subTest(sample=sample.name):
                self.assertTrue((sample / "README.md").is_file(), "Missing README.md")
        descriptions = sorted(SAMPLES.glob("*/README.md"))
        for description in descriptions:
            with self.subTest(sample=description.parent.name):
                text = description.read_text()
                self.assertEqual(re.findall(r"^## (.+)$", text, re.MULTILINE), HEADINGS)
                for heading in HEADINGS:
                    section = text.split(f"## {heading}\n", 1)[1].split("\n## ", 1)[0]
                    self.assertTrue(section.strip(), f"Empty section: {heading}")
                self.assertRegex(text, r"\]\((?:prompt\.md|contexts/[^)]*)\)")
                self.assertIn("](grader.mjs)", text)
                references = text.split("## Grader reference cases\n", 1)[1]
                for label, prefix in (("failure", "fail"), ("pass", "pass")):
                    match = re.search(
                        rf"\[Reference {label}\]\((fixtures/{prefix}[^/)]*/?)\)",
                        references,
                    )
                    self.assertIsNotNone(match, f"Missing reference {label}")
                    self.assertTrue(
                        (description.parent / match.group(1) / "expected.json").is_file(),
                        f"Reference {label} has no expected.json",
                    )
                for target in re.findall(r"\]\(([^)]+)\)", text):
                    if target.startswith(("https:", "http:", "#", "mailto:")):
                        continue
                    path = target.split("#", 1)[0]
                    self.assertTrue((description.parent / path).exists(), target)


if __name__ == "__main__":
    unittest.main()
