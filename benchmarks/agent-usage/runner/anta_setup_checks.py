"""Check an explicit Anta import route independently of app behavior."""

import json
import re
import subprocess
from html.parser import HTMLParser
from pathlib import Path

from host_node import pinned_node


IMPORT_READER = Path(__file__).with_name("anta-setup-imports.mjs")
COMPONENT_ENTRY = re.compile(r"elements/a-[\w-]+(?:\.css)?|components/(?:Select|select|select-parts)\.css")


class HtmlEntries(HTMLParser):
    def __init__(self):
        super().__init__()
        self.entries = []
        self.inline = {}
        self._extension = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "script" and (attrs.get("type") or "").strip().lower() == "module":
            self.add_entry(attrs.get("src"))
            if not attrs.get("src"):
                self._extension = "js"
        elif tag == "link" and "stylesheet" in (attrs.get("rel") or "").split():
            self.add_entry(attrs.get("href"))
        elif tag == "style":
            self._extension = "css"

    def add_entry(self, specifier):
        if specifier:
            if not specifier.startswith(("/", ".", "@antadesign/anta/")):
                specifier = "./" + specifier
            self.entries.append(specifier)

    def handle_endtag(self, tag):
        if tag in {"script", "style"}:
            self._extension = None

    def handle_data(self, data):
        if self._extension and data.strip():
            name = f"index.html-inline-{len(self.inline)}.{self._extension}"
            self.inline[name] = data
            self.entries.append("./" + name)


def add_setup_route_check(outcome, files, mode):
    if mode not in {"bundle", "granular"}:
        return outcome
    html = HtmlEntries()
    html.feed(files.get("index.html", ""))
    result = subprocess.run(
        [pinned_node(), str(IMPORT_READER)],
        input=json.dumps({"files": {**files, **html.inline}, "htmlEntries": html.entries}),
        capture_output=True, text=True, timeout=30,
    )
    if result.returncode:
        raise RuntimeError(f"Anta import analysis failed: {result.stderr.strip()}")
    imports = json.loads(result.stdout)
    has_bundle = "bundle" in imports or "bundle.js" in imports
    has_bundle_styles = "bundle.css" in imports
    has_elements = "elements" in imports or "elements/index" in imports
    has_components = any(COMPONENT_ENTRY.fullmatch(specifier) for specifier in imports)
    if mode == "bundle":
        failures = []
        if not has_bundle:
            failures.append("The app does not load Anta's JavaScript bundle.")
        if not has_bundle_styles:
            failures.append("The app does not load Anta's bundle.css stylesheet.")
        if has_components:
            failures.append("The full-bundle setup must omit individual element imports.")
        if has_elements:
            failures.append("The full-bundle setup must omit the all-elements entry.")
    else:
        failures = []
        if not has_components:
            failures.append("The app does not load an Anta per-component entry.")
        if has_bundle:
            failures.append("The granular setup must not load Anta's JavaScript bundle.")
        if has_bundle_styles:
            failures.append("The granular setup must not load Anta's bundle.css stylesheet.")
        if has_elements:
            failures.append("The granular setup must not load Anta's all-elements entry.")
    outcome.setdefault("diagnostics", {}).update(
        requiredAntaImportRoute=mode, appAntaImports=imports,
    )
    source_score = outcome.get("sourceScore")
    outcome["sourceScore"] = min(1 if source_score is None else source_score, int(not failures))
    outcome.setdefault("sourceFailures", []).extend(failures)
    return outcome
