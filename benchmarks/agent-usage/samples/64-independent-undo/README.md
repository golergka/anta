# Undo archive actions independently

## Purpose

Build an archive list from an empty React app with two messages: **Quarterly report** and **Team update**. Each row has its own Archive action. Archiving removes only that row and exposes that row's own Undo action. Archive both messages, then undo them in either order; each undo restores only its matching message. Keep the remaining row and its controls usable throughout. You may keep Undo available without a timer.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Both messages start visible.
- Archiving both exposes independent undo actions.
- Undoing Team update restores only Team update.
- Undoing Quarterly report restores only Quarterly report.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

Two archive operations share one undo state, so undoing one restores the wrong message or both messages.

## Ideal implementation

Per-message keyed state or equivalent independent action state is valid; timing is intentionally unscored.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
