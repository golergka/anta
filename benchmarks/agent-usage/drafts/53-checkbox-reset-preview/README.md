# Notification reset

The starter has an uncontrolled checked Checkbox and a native form reset. The task adds a live status. The grader checks the status, toggle, and reset.

[Reference failure](fixtures/fail/) controls the checkbox without resetting application state. [Reference pass](fixtures/pass/) restores that state on reset.
[Additional failure](fixtures/fail-onchange/) waits for the applied change before updating the controlled value.

## Baseline evidence

In the baseline, Luna at low effort used the checkbox's post-change
callback for controlled state. The replay passed the initial and reset
checks. Accepting the state request instead made the toggle check pass too.
The replay reused the existing pinned runtime and package.

Anta baseline revision `c1addb2e44f9a5f44c8f62d6d4bd35cf8fdff10e`.
Inspect run `2026-12-01T08-04-27-00-00_anta-benchmark_asbJ7HTfYgVrZ86mPrYP3n.eval`.
