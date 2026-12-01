# Setup phase preview

The task connects the Steps selection to the preview. The grader selects two
phases and reads the preview. [Reference failure](fixtures/fail/) uses a
post-change callback for controlled selection. [Reference pass](fixtures/pass/)
accepts the requested selection.

## Baseline evidence

In the baseline, Luna at low effort left the preview on Details. The saved
source passed the default check and missed both navigation checks. Changing
only the callback to accept the state request made all three checks pass.
The replay reused the existing pinned runtime and package.

Anta baseline revision `c1addb2e44f9a5f44c8f62d6d4bd35cf8fdff10e`.
Inspect run `2026-12-01T08-04-27-00-00_anta-benchmark_asbJ7HTfYgVrZ86mPrYP3n.eval`.
