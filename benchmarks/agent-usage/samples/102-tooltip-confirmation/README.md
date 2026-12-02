# Essential confirmation beside Tooltip

## Purpose

Test that a hint does not hide or contain the essential confirmation workflow.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Confirmation persists after activation.
- Cancel preserves row.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The confirmation is embedded in a disappearing tooltip or is not an independently accessible persistent surface.

## Ideal implementation

Tooltip plus Dialog, or another persistent accessible confirmation implementation.

## Origin

### Calibration

The scorer now accepts both `dialog` and `alertdialog`, which are valid accessible confirmation roles. The Wave 2 Luna artifact scored `behaviorScore: 0.5` only because it used `alertdialog`; after this scorer correction it is not a confirmed target failure.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
