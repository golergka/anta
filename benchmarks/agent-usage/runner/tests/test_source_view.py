import tempfile
import unittest
from pathlib import Path

from source_view import write_source_view


class SourceViewTest(unittest.TestCase):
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


if __name__ == "__main__":
    unittest.main()
