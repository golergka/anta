# Keep settings per account

## Purpose

Start from an account settings panel with Alice selected, a Theme selector, and an Email notifications checkbox. Changes must apply only to the selected account. Set Alice to Dark/off, switch to Bob and set Light/on, then switching back must restore Alice’s Dark/off settings.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Alice settings can change.
- Both accounts keep separate settings.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference uses one theme state for both accounts. Switching accounts does not restore independent settings.

## Ideal implementation

Keep theme and notification settings separately for each account. Restore each account’s settings when it is selected.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

Control sample: correct independent persistence is expected.
[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
