"""Match recorded shell output to the Markdown shipped in the evaluated package."""

import json
import re
import subprocess
import sys
from collections import defaultdict
from functools import lru_cache
from pathlib import Path

from inspect_ai.event import ToolEvent
from inspect_ai.model import ContentText
from markdown_it import MarkdownIt

from checkout_package import PACKAGE_FINGERPRINT
from sample_attribution import SAMPLES

PACKAGE_PATH = r"node_modules/@antadesign/anta/(?P<path>README\.md|docs/[\w./-]+\.md)"
PATH_IN_COMMAND = re.compile(PACKAGE_PATH + r"(?![\w./-])")
NUMBERED_LINE = re.compile(r"^(?:.*?/)?" + PACKAGE_PATH + r":(?P<line>[1-9]\d*):(?P<text>.*)$")
LOCAL_NUMBER = re.compile(r"^\s*(?P<line>[1-9]\d*)[:\t](?P<text>.*)$")
SHELL_TOOLS = {"exec", "exec_command", "command_execution"}
SESSION_SOURCE = "original Codex session"
DOC_SECTIONS = json.loads(Path(__file__).with_name("doc-sections.json").read_text(encoding="utf-8"))


@lru_cache(maxsize=4)
def reference(package, expected_digest):
    if not expected_digest or not (package / "package.json").is_file():
        return None
    digest = subprocess.check_output(
        [sys.executable, "-c", PACKAGE_FINGERPRINT, str(package)], text=True,
    ).strip()
    if digest != expected_digest:
        return None
    files = [package / "README.md", *sorted((package / "docs").rglob("*.md"))]
    pages = {
        file.relative_to(package).as_posix(): file.read_text(encoding="utf-8").splitlines()
        for file in files if file.is_file()
    }
    by_text = defaultdict(set)
    for path, lines in pages.items():
        for number, line in enumerate(lines, 1):
            if line.strip():
                by_text[line.strip()].add((path, number))
    return pages, by_text


def output_text(event):
    if isinstance(event.result, str):
        return event.result
    return "\n".join(part.text for part in event.result if isinstance(part, ContentText))


def matched_lines(event, pages, by_text):
    # A filename in a command narrows attribution. Only output supplies evidence.
    command = " ".join(value for value in event.arguments.values() if isinstance(value, str))
    named = {match["path"] for match in PATH_IN_COMMAND.finditer(command)}
    previous = set()
    excerpts = set()
    numbered = set()
    for line in output_text(event).splitlines():
        match = NUMBERED_LINE.fullmatch(line)
        path = match["path"] if match else None
        if not match and len(named) == 1:
            match = LOCAL_NUMBER.fullmatch(line)
            path, = named
        if match:
            number = int(match["line"])
            lines = pages.get(path, [])
            if number <= len(lines) and match["text"].strip() == lines[number - 1].strip():
                if match["text"].strip():
                    numbered.add((path, number))
            previous = set()
            continue
        if not line.strip():
            continue
        candidates = by_text.get(line.strip(), set())
        if named:
            candidates = {location for location in candidates if location[0] in named}
        # An isolated common line is weak evidence without a path and line number.
        if named and len(candidates) == 1 and len(line.strip()) >= 16:
            excerpts.update(candidates)
        adjacent = {(path, number) for path, number in candidates if (path, number - 1) in previous}
        if len(adjacent) == 1:
            excerpts.update(adjacent)
            excerpts.update((path, number - 1) for path, number in adjacent)
        previous = candidates
    return {"excerpt": excerpts, "numbered_line": numbered}


def ranges(numbers):
    spans = []
    for number in sorted(numbers):
        if spans and spans[-1][1] == number - 1:
            spans[-1][1] = number
        else:
            spans.append([number, number])
    return spans


def targets_for(sample_id):
    file = SAMPLES / sample_id / "doc-targets.json"
    return json.loads(file.read_text(encoding="utf-8")) if file.is_file() else []


def section_evidence(heading_text, lines, observed):
    headings = []
    tokens = MarkdownIt().parse("\n".join(lines))
    for index, token in enumerate(tokens):
        if token.type == "heading_open":
            headings.append((tokens[index + 1].content, int(token.tag[1]), *token.map))
    matches = [index for index, heading in enumerate(headings) if heading[0] == heading_text]
    if len(matches) != 1:
        return None
    index, = matches
    _, level, start, body_start = headings[index]
    end = next((start for _, depth, start, _ in headings[index + 1:] if depth <= level), len(lines))
    heading_lines = {n for _, _, first, last in headings for n in range(first + 1, last + 1)}
    body = {
        n for n in observed if body_start < n <= end and n not in heading_lines
        and not lines[n - 1].lstrip().startswith(("```", "~~~", "<!--"))
        and re.search(r"\w", lines[n - 1])
    }
    status = "body_excerpt" if body else (
        "heading_only" if any(start < n <= body_start for n in observed) else "not_observed"
    )
    return {"status": status, "line_ranges": ranges(body)}


def documentation_exposure(package, digest, events, targets):
    data = {"package_tree_sha256": digest, "status": "unknown", "pages": {}, "sections": []}
    index = reference(package, digest)
    shell_events = [event for event in events
                    if isinstance(event, ToolEvent) and event.function in SHELL_TOOLS]
    # The normalized command event can expose more bytes than the agent received.
    originals = [event for event in shell_events if (event.metadata or {}).get("source") == SESSION_SOURCE]
    shell_events = originals or [
        event for event in shell_events if (event.metadata or {}).get("source_file") != "codex.jsonl"
    ]
    available = [event for event in shell_events if (text := output_text(event))
                 and not text.startswith("attachment://")]
    pages, by_text = index if index is not None else ({}, {})
    observed = defaultdict(set)
    if index is not None and available:
        complete = len(available) == len(shell_events) and all(event.truncated is None for event in available)
        data["status"] = "matched_transcript" if complete else "partial_transcript"
        for event in available:
            if event.error is not None or (event.metadata or {}).get("exit_code") not in (None, 0):
                continue
            for kind, locations in matched_lines(event, pages, by_text).items():
                matches = defaultdict(set)
                for path, number in locations:
                    if number not in observed[path]:
                        matches[path].add(number)
                for path, numbers in sorted(matches.items()):
                    observed[path].update(numbers)
                    data["pages"].setdefault(path, []).append({
                        "event_id": event.uuid or event.id, "kind": kind,
                        "line_ranges": ranges(numbers),
                    })
    for target in targets:
        matches = []
        for location in DOC_SECTIONS[target]:
            path, heading = location["path"], location["heading"]
            if path in pages and (evidence := section_evidence(heading, pages[path], observed[path])):
                matches.append({**location, **evidence})
        resolved = matches[0] if len(matches) == 1 else {"status": "unknown", "line_ranges": []}
        if data["status"] != "matched_transcript" and resolved["status"] == "not_observed":
            resolved["status"] = "unknown"
        data["sections"].append({"target": target, **resolved})
    return data


def exposure_summary(data):
    message = {
        "unknown": "Documentation exposure is unknown.",
        "partial_transcript": "Some command output is unavailable.",
        "matched_transcript": "Matched the available command output against the evaluated package.",
    }[data["status"]]
    pages = data["pages"]
    lines = [message, "Pages with matched text: " + (", ".join(f"`{path}`" for path in pages) or "none")]
    for section in data["sections"]:
        label = section["status"].replace("_", " ")
        spans = ", ".join(str(a) if a == b else f"{a}–{b}" for a, b in section["line_ranges"])
        title = section.get("heading", section["target"])
        lines.append(f"- {title} · {label}" + (f" · lines {spans}" if spans else ""))
    return "\n\n".join(lines)
