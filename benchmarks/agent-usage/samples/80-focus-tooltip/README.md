# Focus-accessible Tooltip

## Purpose

Test Tooltip behavior for pointer hover, keyboard focus, Escape dismissal, and focus retention without requiring a particular native title implementation.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Use Anta Tooltip for the copy action.

The grader records these behavior checks:

- Focus shows explanation.
- Escape hides explanation and keeps focus.
- Hover shows explanation.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The agent uses a hover-only CSS tooltip or `title`, so keyboard focus and Escape behavior are missing.

## Ideal implementation

Anta Tooltip around a focusable Button, or another accessible implementation with the same visible behavior.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
