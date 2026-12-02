# Setup phase preview

This existing-project sample starts with a working phase selector and a static
preview. The grader reads the selected phase and visible preview on load and
after selecting Review and Finish. The preview can use ordinary text or a
status element. The Anta check verifies that the phase selector uses Anta.

[Reference failure](fixtures/fail/) uses a post-change callback for controlled
selection. Details still shows on load. [Reference pass](fixtures/pass/) accepts
the requested selection. Keeping the selector uncontrolled and mirroring its
applied selection can also satisfy the task.

## Baseline evidence

At context 0, `gpt-5.6-luna` at low effort changed the selector to controlled
`value` with `onValueChange`. The selector and preview stayed on Details
because the callback waits for the value to change. The saved source passed
the default check and missed both navigation checks. Changing only the callback
to accept the state request made all three checks pass in replay.

Anta baseline revision `c1addb2e44f9a5f44c8f62d6d4bd35cf8fdff10e`.
Inspect run `2026-12-01T08-04-27-00-00_anta-benchmark_asbJ7HTfYgVrZ86mPrYP3n.eval`.
