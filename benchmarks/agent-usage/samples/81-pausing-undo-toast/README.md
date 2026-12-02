# Pausing Undo toast

## Purpose

Test a single Toaster entry with a 5000ms timer that pauses while its Undo action has keyboard focus and removes itself after restoration.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Expected failure

The agent uses a permanent or one-off notice, creates duplicate toasts, or lets the 5000ms timer expire while Undo is focused.

## Valid alternatives

Default `Toaster.manager` or an isolated store; the toast can render a Banner, Card, or custom content if lifecycle and focus behavior are preserved.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

## Scoring

- **Use.** Use Anta Toaster for the archive notice.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
