# Alert preview

## Purpose

This existing-project sample connects the Email alerts switch to its preview.
The grader checks the control and visible preview on load and after toggling in
each direction. It checks that the switch reached enabled before testing the
transition back to disabled. The Anta check targets the Email alerts control.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Starts disabled.
- Enabling updates preview.
- Disabling updates preview.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference failure does not pass these checks: enabling updates preview; disabling updates preview.

## Ideal implementation

The reference pass accepts state requests.

## Origin

### Baseline evidence

At context 0, `gpt-5.6-luna` produced one target failure and two controls
across three trials. The failed run used `onValueChange` for controlled state.
Enabling left the switch and preview disabled. The original grader awarded two
of three checks because the switch was already disabled at the end. The current
failure fixture earns one of three checks because the switch never reaches the
state needed to demonstrate disabling.

Anta baseline revision `c1addb2e44f9a5f44c8f62d6d4bd35cf8fdff10e`.
Inspect run `2026-12-01T06-58-58-00-00_anta-benchmark_gaH5UWzbubfGSoVBikueGK.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) uses a post-change callback for the
controlled switch. The initial disabled state still works.
[Reference pass](fixtures/pass/) accepts state requests. An uncontrolled switch
that updates the preview after each applied change can also pass.
