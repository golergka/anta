# Keep focus on a moved job

## Purpose

Build a small queued-jobs list from an empty React app. Show three rows in this order: **Import customers**, **Generate report**, and **Send digest**. Each row has Move up and Move down buttons. Activate a move button with the keyboard as well as the pointer. After a move, keep focus somewhere operable in the same moved row. At the first and last positions, the unavailable boundary action may be disabled.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader moves the middle job with Enter, checks focus in the moved row,
then moves the job again with the keyboard and pointer.

## Expected failure

[Reference failure](fixtures/fail/) loses focus when a job moves.

## Ideal implementation

The reference pass focuses an enabled button in the moved row.

## Origin

In the baseline, Luna at low effort moved jobs correctly but tried to
focus the same direction button after the move disabled it. A replay
passed every check except focus. Falling back to the enabled opposite
action made all five checks pass.

Anta revision `c1addb2e44f9a5f44c8f62d6d4bd35cf8fdff10e`.
Inspect run `2026-12-01T08-04-27-00-00_anta-benchmark_asbJ7HTfYgVrZ86mPrYP3n.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) loses focus when a job moves.
[Reference pass](fixtures/pass/) focuses an enabled button in the moved row.
