"""Check the real installer, package provenance, and onboarding fixtures without inference."""

import asyncio
import json
import os
import unittest
from types import SimpleNamespace

from grading import GRADER_MODULES, SAMPLES, verify
from checkout_package import PACKAGE_FINGERPRINT
from run import install_network
from suite import benchmark_result
from workspace import HERE, docker, load_manifest, overlay_workspace, sample_workspace


class InstallNetwork(unittest.TestCase):
    def test_documented_installers_get_the_same_development_package(self):
        manifest = load_manifest()
        with install_network(manifest) as network:
            for command in (("npm", "install"), ("pnpm", "add"), ("bun", "add")):
                with self.subTest(manager=command[0]), sample_workspace(manifest, install_network=network) as worker:
                    docker("exec", worker, "sh", "-ec",
                           "test ! -e node_modules/@antadesign/anta && test ! -e /opt/anta-source && test ! -e .anta.tgz")
                    docker("exec", worker, *command, "@antadesign/anta", timeout=150)
                    package = "/workspace/node_modules/@antadesign/anta"
                    digest = docker("exec", worker, "python", "-c", PACKAGE_FINGERPRINT, package)
                    self.assertEqual(digest.stdout.strip(), manifest["anta_package_tree_sha256"])
                    docker("exec", worker, "sh", "-ec",
                           'test -f "$1/docs/install-config.md" && test -z "$(find -L "$1" -type d -name benchmarks)"',
                           "verify", package)
                    if command[0] == "npm":
                        docker("exec", worker, "npm", "ci", timeout=150)
                        digest = docker("exec", worker, "python", "-c", PACKAGE_FINGERPRINT, package)
                        self.assertEqual(digest.stdout.strip(), manifest["anta_package_tree_sha256"])

    def test_online_workers_cannot_fetch_the_site_or_the_public_benchmark(self):
        manifest = load_manifest()
        with install_network(manifest) as network, sample_workspace(manifest, install_network=network) as worker:
            for origin in ("https://anta.design", "https://github.com", "https://raw.githubusercontent.com",
                           "https://registry.npmjs.org"):
                result = docker("exec", worker, "curl", "-sS", "--connect-timeout", "10", origin, check=False)
                self.assertIn("CONNECT tunnel failed, response 403", result.stderr)
            docker("exec", worker, "curl", "-fsS", "--max-time", "30", "https://docs.npmjs.com/")
            status = docker("exec", worker, "curl", "-sS", "-o", "/dev/null", "-w", "%{http_code}",
                            "http://127.0.0.1:4873/@antadesign%2fanta/0.3.16").stdout
            self.assertEqual(status, "404")
            matches = json.loads(docker("exec", worker, "npm", "search", "--json", "@antadesign/anta").stdout)
            self.assertIn(("@antadesign/anta", manifest["anta_version"]),
                          {(match["name"], match["version"]) for match in matches})
            self.assertEqual(docker("exec", worker, "npm", "view", "preact@11.0.0", "version").stdout.strip(), "11.0.0")
            self.assertNotEqual(docker("exec", worker, "curl", "--noproxy", "*", "--connect-timeout", "5",
                                       "https://anta.design", check=False).returncode, 0)


class OnboardingFixtures(unittest.TestCase):
    def test_reference_submissions(self):
        selected = set(os.environ.get("ANTA_ONBOARDING_SAMPLES", "").split())
        manifest = load_manifest()
        with install_network(manifest) as network:
            for sample in sorted(SAMPLES.glob("onboarding-*")):
                if selected and sample.name not in selected:
                    continue
                for fixture in sorted((sample / "fixtures").iterdir()):
                    with self.subTest(sample=sample.name, fixture=fixture.name):
                        self.grade_fixture(manifest, network, sample, fixture)

    def grade_fixture(self, manifest, network, sample, fixture):
        with sample_workspace(manifest, install_network=network) as worker:
            starter = sample / "starter"
            overlay_workspace(worker, starter, app_files=True)
            if sample.name == "onboarding-install-ci" and fixture.name == "fail-stale-lock":
                docker("exec", worker, "cp", "package-lock.json", "/tmp/starter-lock.json")
            if fixture.name != "fail":
                dependency_flag = "--save-dev" if fixture.name == "dev-only" else "--save-prod"
                docker("exec", worker, "npm", "install", "--save-exact", dependency_flag, "@antadesign/anta", timeout=150)
                if sample.name == "onboarding-install-ci" and fixture.name == "fail-stale-lock":
                    docker("exec", worker, "cp", "/tmp/starter-lock.json", "package-lock.json")
            elif (starter / "package.json").is_file():
                docker("exec", worker, "npm", "ci", timeout=150)
            overlay_workspace(worker, fixture, app_files=True)
            grade = verify(worker, sample.name)
        expected = json.loads((fixture / "expected.json").read_text())
        details = (grade["steps"], grade["diagnostics"], grade["browserErrors"])
        def assert_expected(actual, expected):
            for key, value in expected.items():
                if isinstance(value, dict):
                    assert_expected(actual[key], value)
                else:
                    self.assertEqual(actual[key], value, details)

        assert_expected(grade, expected)
        prerender = grade["diagnostics"].get("rendererConfiguration", {}).get("prerender", {})
        if sample.name == "onboarding-settings" and fixture.name == "pass":
            self.assertTrue(
                any(instance["factories"] for instance in prerender.get("instances", [])),
                prerender,
            )
        explanations = [
            *expected.get("useFailures", []),
            *(issue["message"] for issue in prerender.get("issues", [])),
        ]
        if explanations:
            scorer = benchmark_result()
            state = SimpleNamespace(metadata={"verification": grade})
            score = asyncio.run(scorer(state, None))
            self.assertEqual(score.value["use"], 0)
            self.assertEqual(score.value["behavior"], expected["behaviorScore"])
            for failure in explanations:
                self.assertIn(failure, grade["useFailures"])
                self.assertIn(failure, score.explanation)
        if grade["use"] is False:
            self.assertTrue(grade.get("useFailures"), details)

    def test_renderer_matrix(self):
        manifest = load_manifest()
        toolbar = SAMPLES / "onboarding-toolbar" / "starter" / "package.json"
        preact = json.loads(toolbar.read_text())["dependencies"]["preact"]
        with install_network(manifest) as network, sample_workspace(manifest, install_network=network) as worker:
            docker("exec", worker, "npm", "install", "--no-save", "--no-audit", "--no-fund",
                   "@antadesign/anta", f"preact@{preact}", timeout=150)
            self.check_renderer_matrix(worker)

    def check_renderer_matrix(self, worker):
        directory = docker("exec", worker, "mktemp", "-d").stdout.strip()
        docker("exec", worker, "mkdir", f"{directory}/tests")
        for module in GRADER_MODULES:
            if module.endswith(".mts"):
                docker("cp", str(HERE / module), f"{worker}:{directory}/{module}")
        test = "tests/renderer-spy.test.mjs"
        docker("cp", str(HERE / test), f"{worker}:{directory}/{test}")
        result = docker("exec", worker, "node", "--test", f"{directory}/{test}", timeout=90, check=False)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
