# Essential confirmation beside Tooltip

Test that a hint does not hide or contain the essential confirmation workflow.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Expected failure

The confirmation is embedded in a disappearing tooltip or is not an independently accessible persistent surface.

## Valid alternatives

Tooltip plus Dialog, or another persistent accessible confirmation implementation.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

## Calibration

The scorer now accepts both `dialog` and `alertdialog`, which are valid accessible confirmation roles. The Wave 2 Luna artifact scored `behaviorScore: 0.5` only because it used `alertdialog`; after this scorer correction it is not a confirmed target failure.
