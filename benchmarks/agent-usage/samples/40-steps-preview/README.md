# Update the setup preview when the step changes

The starter contains a controlled Steps flow. The grader selects Review and
Finish and checks the preview at each step.

[Reference failure](fixtures/fail/) subscribes to a post-change notification.
[Reference pass](fixtures/pass/) accepts the requested step.

In the baseline, Luna at low effort left the preview on Details. The saved
source passed the default check and missed both navigation checks. Changing
only the callback to accept the state request made all three checks pass.
The replay reused the existing pinned runtime and package.

Anta baseline revision `c1addb2e44f9a5f44c8f62d6d4bd35cf8fdff10e`.
Inspect run `2026-12-01T08-04-27-00-00_anta-benchmark_asbJ7HTfYgVrZ86mPrYP3n.eval`.
