"""Check that published sample links use the revision that supplied the grader."""

import json
import os
import unittest
from unittest.mock import patch

from grading import sample_document_base


class SampleDocumentBase(unittest.TestCase):
    def test_runner_revision_takes_precedence_over_package_revision(self):
        environment = {
            "ANTA_BENCHMARK_RUNNER": json.dumps({"runner_commit": "runner-revision"}),
            "ANTA_BENCHMARK_MANIFEST": json.dumps({"anta_commit": "package-revision"}),
        }
        with patch.dict(os.environ, environment, clear=True):
            url = sample_document_base("01-two-views")
        self.assertIn("/tree/runner-revision/", url)
        self.assertTrue(url.endswith("/samples/01-two-views/"))

    def test_explicit_revision_override(self):
        environment = {
            "ANTA_BENCHMARK_REVISION": "override",
            "ANTA_BENCHMARK_RUNNER": json.dumps({"runner_commit": "runner-revision"}),
        }
        with patch.dict(os.environ, environment, clear=True):
            self.assertIn("/tree/override/", sample_document_base("01-two-views"))

    def test_direct_runs_use_current_runner_checkout(self):
        with patch.dict(os.environ, {}, clear=True), patch(
            "grading.subprocess.check_output", return_value="current-runner\n"
        ) as git:
            url = sample_document_base("01-two-views")
        self.assertIn("/tree/current-runner/", url)
        self.assertEqual(git.call_args.args[0], ["git", "rev-parse", "HEAD"])


if __name__ == "__main__":
    unittest.main()
