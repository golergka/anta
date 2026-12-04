"""Build a static, read-only browser for a sample's submitted source."""

import re
from html import escape
from pathlib import Path
from urllib.parse import urljoin, urlparse

from markdown_it import MarkdownIt
from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import TextLexer, get_lexer_for_filename
from pygments.util import ClassNotFound


from grade_explanation import describe_check, explain_grade


def check_results(steps, blocked_checks):
    rows = []
    for stage, result in steps.items():
        checks = result.items() if isinstance(result, dict) else [(None, result)]
        for check, value in checks:
            name = describe_check(stage, check) if check and check != "error" else stage
            status = "Passed" if value is True else "Failed" if value is False else "Could not check"
            detail = f" — {value}" if check == "error" else ""
            if value is False and name in blocked_checks:
                status = "Blocked"
                detail = f" — prerequisite: {blocked_checks[name]}"
            rows.append(f'<tr><td>{escape(name + detail)}</td><td>{status}</td></tr>')
    if not rows:
        return ""
    return '<details><summary>Individual checks</summary><div class="detail-content"><table class="checks"><thead><tr><th>Check</th><th>Result</th></tr></thead><tbody>' + ''.join(rows) + '</tbody></table></div></details>'


def observation(value):
    if isinstance(value, dict):
        return '<dl>' + ''.join(f'<dt>{escape(re.sub(r"(?<=[a-z])(?=[A-Z])", " ", str(key)).replace("_", " ").capitalize())}</dt><dd>{observation(item)}</dd>' for key, item in value.items()) + '</dl>'
    if isinstance(value, list):
        return '<ul>' + ''.join(f'<li>{observation(item)}</li>' for item in value) + '</ul>' if value else 'None'
    if value is None:
        return 'Not available'
    if isinstance(value, bool):
        return 'Yes' if value else 'No'
    return escape(str(value))


def write_source_view(destination: Path, files: dict[str, str], omitted: list[str], *, sample_document="", agent_prompt="", grade=None, document_base="", changed_files=None, removed_files=()):
    formatter = HtmlFormatter(linenos="table", cssclass="highlight")
    paths = sorted(files, key=lambda path: (path != "src/App.tsx", path))
    changed = set(paths if changed_files is None else changed_files)
    links, sections, other_sections = [], [], []
    for index, path in enumerate(paths):
        label = escape(path)
        try:
            lexer = get_lexer_for_filename(path)
        except ClassNotFound:
            lexer = TextLexer()
        code = highlight(files[path], lexer, formatter)
        section = f'<section id="file-{index}"><h2>{label}</h2>{code}</section>'
        if path in changed:
            links.append(f'<a href="#file-{index}">{label}</a>')
            sections.append(section)
        else:
            other_sections.append(section)
    if removed_files:
        removed = ''.join(f'<li>{escape(path)}</li>' for path in removed_files)
        sections.append(f'<section><h2>Deleted files</h2><ul>{removed}</ul></section>')
    other = f'<details class="other-files"><summary>Other project files ({len(other_sections)})</summary><div class="detail-content">{"".join(other_sections)}</div></details>' if other_sections else ""
    files_label = "Agent-changed files" if changed_files is not None else "Source files (change information unavailable)"
    empty = '<p>No captured source files changed.</p>' if changed_files is not None else '<p>No source files were captured.</p>'
    warning = ""
    if omitted:
        warning = '<p class="warning">Source files not shown: ' + escape(", ".join(omitted)) + "</p>"
    context = ""
    if sample_document:
        markdown = MarkdownIt("commonmark", {"html": False})
        tokens = markdown.parse(sample_document)
        for token in tokens:
            unlinked = 0
            for child in token.children or []:
                if child.type == "link_open":
                    href = child.attrGet("href") or ""
                    if not urlparse(href).scheme and not href.startswith("#"):
                        if document_base:
                            child.attrSet("href", urljoin(document_base, href))
                        else:
                            child.type = "text"
                            child.content = ""
                            unlinked += 1
                elif child.type == "link_close" and unlinked:
                    child.type = "text"
                    child.content = ""
                    unlinked -= 1
        rendered = markdown.renderer.render(tokens, markdown.options, {})
        prompt = f'<h3>Prompt given to the agent</h3>{markdown.render(agent_prompt)}' if agent_prompt else ""
        context += f'<details><summary>Sample document</summary><div class="detail-content">{prompt}{rendered}</div></details>'
    if grade is not None:
        failures = explain_grade(grade, sample_document)
        summary = "Failed" if failures else "Passed"
        items = ''.join(f'<li>{escape(failure)}</li>' for failure in failures)
        result = f'<ul>{items}</ul>' if failures else '<p>All applicable checks passed.</p>'
        scores = []
        if "behaviorScore" in grade:
            scores.append(f'Behavior: {grade["behaviorScore"]:.0%}')
        if grade.get("use") is not None:
            scores.append('Anta use: ' + ('passed' if grade['use'] else 'failed'))
        if grade.get("sourceScore") is not None:
            scores.append(f'Source: {grade["sourceScore"]:.0%}')
        score_line = f'<p>{escape(" · ".join(scores))}</p>' if scores else ""
        checks = check_results(grade.get("steps", {}), grade.get("diagnostics", {}).get("blockedChecks", {}))
        observations = {key: grade[key] for key in ("diagnostics", "diagnostic", "browserErrors") if grade.get(key)}
        diagnostics = f'<details><summary>Grader observations</summary><div class="detail-content">{observation(observations)}</div></details>' if observations else ""
        context += f'<details><summary>Grader result · {summary}</summary><div class="detail-content">{score_line}{result}{checks}{diagnostics}</div></details>'
    page = f'''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Submitted source</title>
<style>{formatter.get_style_defs('.highlight')}
*{{box-sizing:border-box}}body{{margin:0;color:#24292f;background:#f6f8fa;font:14px system-ui,sans-serif}}
header{{padding:20px 28px;background:white;border-bottom:1px solid #d0d7de}}h1{{margin:0;font-size:20px}}
header p{{margin:6px 0 0;color:#57606a}}.layout{{display:grid;grid-template-columns:240px minmax(0,1fr);gap:24px;padding:24px}}
nav{{position:sticky;top:24px;align-self:start;display:grid;gap:8px;overflow-wrap:anywhere}}a{{color:#0969da}}
section{{background:white;border:1px solid #d0d7de;border-radius:8px;margin-bottom:20px;overflow:hidden;scroll-margin-top:12px}}
h2{{margin:0;padding:12px 16px;font:600 14px ui-monospace,monospace;background:#f6f8fa;border-bottom:1px solid #d0d7de}}
.highlight{{overflow:auto;font:13px/1.55 ui-monospace,SFMono-Regular,Consolas,monospace}}.highlight table{{border-spacing:0}}
.highlight pre{{margin:0;padding:14px 16px}}.linenos{{color:#8c959f;text-align:right;user-select:none;border-right:1px solid #eaeef2}}
.context{{padding:20px 28px 0}}details{{background:white;border:1px solid #d0d7de;border-radius:8px;margin-bottom:12px}}summary{{cursor:pointer;padding:12px 16px;font-weight:600}}.detail-content{{padding:0 16px 16px;overflow-wrap:anywhere}}.detail-content pre{{overflow:auto;white-space:pre-wrap}}
.checks{{border-collapse:collapse;width:100%;text-align:left}}.checks th,.checks td{{padding:8px;border-bottom:1px solid #d0d7de;vertical-align:top}}.checks td:last-child{{white-space:nowrap}}dt{{font-weight:600}}dd{{margin:4px 0 12px}}
.warning{{color:#9a6700}}@media(max-width:700px){{.layout{{display:block;padding:16px}}nav{{position:static;margin-bottom:20px}}}}
</style></head><body><header><h1>Submitted source</h1><p>Read-only snapshot from the sample worker.</p></header>
<div class="context">{context}</div><div class="layout"><nav aria-label="{files_label}"><strong>{files_label}</strong>{''.join(links)}</nav><main>{warning}{''.join(sections) or empty}{other}</main></div></body></html>'''
    destination.mkdir(parents=True, exist_ok=True)
    (destination / "index.html").write_text(page, encoding="utf-8")
