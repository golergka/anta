# Essential confirmation beside Tooltip

Test that a hint does not hide or contain the essential confirmation workflow.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Expected failure

The confirmation is embedded in a disappearing tooltip or is not an independently accessible persistent surface.

## Valid alternatives

Tooltip plus Dialog, or another persistent accessible confirmation implementation.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
