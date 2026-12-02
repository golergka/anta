# Banner action preserves task state

## Purpose

Test independent notification state while the underlying task list remains stable.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Tasks start in order.
- Retry changes only notice.
- Dismissing notice preserves ordered tasks.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

Retry mutates/removes the task list, or the notice disappears without showing the passed state.

## Ideal implementation

Controlled Banner or equivalent notification component with separate task and notice state.

## Origin

### Calibration

The scorer now accepts dismissal button names beginning with `Dismiss`, including `Dismiss notice`. Wave 2 Luna’s `behaviorScore: 0.6667` was caused only by that overly strict accessible-name check; after correction it is not a confirmed target failure.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
