# Pausing Undo toast

## Purpose

Test a single Toaster entry with a 5000ms timer that pauses while its Undo action has keyboard focus and removes itself after restoration.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Use Anta Toaster for the archive notice.

The grader records these behavior checks:

- Archive shows one toast.
- Focused Undo pauses the timer.
- Undo restores and removes the toast.
- Later archive creates a fresh toast.
- An unfocused toast expires after five seconds.
- When Undo loses focus, the timer resumes for its remaining time.

## Expected failure

The agent uses a permanent or one-off notice, creates duplicate toasts, or lets the 5000ms timer expire while Undo is focused.

## Ideal implementation

Default `Toaster.manager` or an isolated store; the toast can render a Banner, Card, or custom content if lifecycle and focus behavior are preserved.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.

[Permanent toast reference](fixtures/fail-permanent/) uses Anta but never expires.
