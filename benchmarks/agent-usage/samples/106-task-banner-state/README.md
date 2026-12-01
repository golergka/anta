# Banner action preserves task state

Test independent notification state while the underlying task list remains stable.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Expected failure

Retry mutates/removes the task list, or the notice disappears without showing the passed state.

## Valid alternatives

Controlled Banner or equivalent notification component with separate task and notice state.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

## Calibration

The scorer now accepts dismissal button names beginning with `Dismiss`, including `Dismiss notice`. Wave 2 Luna’s `behaviorScore: 0.6667` was caused only by that overly strict accessible-name check; after correction it is not a confirmed target failure.
