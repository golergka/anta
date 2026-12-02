# Focus-accessible Tooltip

## Purpose

Test Tooltip behavior for pointer hover, keyboard focus, Escape dismissal, and focus retention without requiring a particular native title implementation.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Expected failure

The agent uses a hover-only CSS tooltip or `title`, so keyboard focus and Escape behavior are missing.

## Valid alternatives

Place the tooltip inside a focusable control.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

## Scoring

- **Use.** Use Anta Tooltip for the copy action.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
