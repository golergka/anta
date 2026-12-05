"""Translate recorded grader checks into readable results."""

import re


def scoring_requirement(document, label):
    scoring = document.split("## Scoring", 1)[-1].split("\n## ", 1)[0]
    match = re.search(
        rf"^- \*\*{re.escape(label)}\.\*\*[ \t]*(.+(?:\n[ \t]{{2,}}[^\n]+)*)",
        scoring, re.MULTILINE | re.IGNORECASE,
    )
    if not match:
        return ""
    return re.sub(r"\*\*|`", "", " ".join(line.strip() for line in match.group(1).splitlines()))


def describe_check(stage, check):
    target = {"initial": "A", "click B": "B", "ArrowLeft": "A", "ArrowRight": "B"}.get(stage)
    if target:
        other = "B" if target == "A" else "A"
        text = "One" if target == "A" else "Two"
        requirement = {
            "selection": f"{target} must be selected and {other} unselected",
            "text": f"only {text} must be visible",
            "layout": "the controls must sit side by side above a single line of text",
            "underline": f"{target} must have the selected underline",
            "focus": f"keyboard focus must move to {target}",
        }.get(check)
        if requirement:
            return f"{stage}: {requirement}"
    return f"{stage}: {check}"


def explain_grade(grade, document=""):
    failures = []
    if grade.get("use") is False:
        if grade.get("useFailures"):
            failures.extend(grade["useFailures"])
        else:
            requirement = scoring_requirement(document, "Use")
            failures.append("Required Anta usage was not detected." + (f" Expected: {requirement}" if requirement else ""))
    if grade.get("behaviorScore", 1) != 1:
        checks = []
        blocked = []
        diagnostics = grade.get("diagnostics", {})
        interaction_errors = diagnostics.get("interactionErrors", {})
        blocked_checks = diagnostics.get("blockedChecks", {})
        for name, value in grade.get("steps", {}).items():
            if value is False:
                if prerequisite := blocked_checks.get(name):
                    blocked.append(f"Behavior check blocked: {name}. Prerequisite failed: {prerequisite}.")
                    continue
                reason = interaction_errors.get(name)
                checks.append(f"{name} ({reason})" if reason else name)
            elif isinstance(value, dict):
                for check, passed in value.items():
                    if passed is False:
                        checks.append(describe_check(name, check))
                    elif check == "error" and passed:
                        checks.append(f"{name}: check could not complete ({passed})")
        if grade.get("controlsError") and not checks:
            checks.append("Controls could not be found: " + str(grade["controlsError"]))
        interaction_error = diagnostics.get("interactionError")
        if interaction_error:
            checks.append(f"A browser action could not complete ({interaction_error})")
        if checks:
            failures.extend(f"Behavior check failed: {check}." for check in checks)
        elif not blocked:
            failures.append("Behavior checks did not all pass; the grader did not identify a specific failed check.")
        failures.extend(blocked)
    setup_checks = [] if grade.get("useFailures") else grade.get("diagnostics", {}).get("antaSetupFailures", [])
    for check in setup_checks:
        message = f"Anta setup check failed: {check}."
        if message not in failures and not any(f"Behavior check failed: {check}." == failure for failure in failures):
            failures.append(message)
    if grade.get("sourceScore", 1) != 1:
        if grade.get("sourceFailures"):
            failures.extend(grade["sourceFailures"])
        else:
            requirement = scoring_requirement(document, "Source")
            failures.append("The source requirement was not met." + (f" Expected: {requirement}" if requirement else ""))
    if grade.get("useError") and not grade.get("useFailures"):
        failures.append("The Anta usage check could not complete: " + str(grade["useError"]))
    if grade.get("error"):
        failures.append("The grader could not complete: " + str(grade["error"]))
    return failures
