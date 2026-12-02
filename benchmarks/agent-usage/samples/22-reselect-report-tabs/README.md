# Reselect the active report tab

## Purpose

Test an explicit reselect interaction when a detached detail panel is visible.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Use Anta Tabs for the report views.

The grader records these behavior checks:

- Summary starts selected with detached detail visible.
- Selecting Details updates the selected panel.
- Reselecting Details returns to overview and hides detached detail.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The agent handles only value changes, so clicking the already-active tab leaves the detached detail panel open.

## Ideal implementation

Anta Tabs with a supported reselect path or an accessible custom tablist with explicit same-tab handling.

## Origin

The exploration feed findings note that a selection-change callback does not guarantee behavior on a second click of the selected tab.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
