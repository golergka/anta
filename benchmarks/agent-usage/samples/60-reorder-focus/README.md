# Keep focus on a moved job

The grader moves the middle job with Enter, checks focus in the moved row,
then moves the job again with the keyboard and pointer.

[Reference failure](fixtures/fail/) loses focus when a job moves.
[Reference pass](fixtures/pass/) focuses an enabled button in the moved row.

In the baseline, Luna at low effort moved jobs correctly but tried to
focus the same direction button after the move disabled it. A replay
passed every check except focus. Falling back to the enabled opposite
action made all five checks pass.

Anta revision `c1addb2e44f9a5f44c8f62d6d4bd35cf8fdff10e`.
Inspect run `2026-12-01T08-04-27-00-00_anta-benchmark_asbJ7HTfYgVrZ86mPrYP3n.eval`.
