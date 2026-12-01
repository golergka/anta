# Keep a notification preview in sync with a checkbox and reset

The starter has a checked Anta Checkbox and native form reset. The grader
checks the live preview before a change, after toggling, and after reset.

[Reference failure](fixtures/fail-callback/) wires the wrong callback and
keeps reset handling. [Reference pass](fixtures/pass/) applies toggle and
reset changes. The [missing reset fixture](fixtures/fail/) covers a
separate stale preview after reset.

In the baseline, Luna at low effort used the checkbox's post-change
callback for controlled state. The replay passed the initial and reset
checks. Accepting the state request instead made the toggle check pass too.
The replay reused the existing pinned runtime and package.

Anta baseline revision `c1addb2e44f9a5f44c8f62d6d4bd35cf8fdff10e`.
Inspect run `2026-12-01T08-04-27-00-00_anta-benchmark_asbJ7HTfYgVrZ86mPrYP3n.eval`.
