# Notification reset

## Purpose

This existing-project sample starts with an uncontrolled checked Checkbox and
a native form reset. The grader checks the checkbox and visible status on load,
after toggling off, and after resetting from unchecked. It verifies Anta use
on the Notifications checkbox.

[Reset failure](fixtures/fail-reset/) toggles correctly and leaves the
controlled state unchecked on reset. [Callback variant](fixtures/fail-callback/)
reads the current event target and has the same post-change dependency as the
reference failure.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Starts enabled.
- Toggle updates preview.
- Reset restores the enabled state.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference failure does not pass these checks: toggle updates preview; reset restores the enabled state.

## Ideal implementation

The reference pass handles the requested state and restores it on reset.

## Origin

### Baseline evidence

At context 0, `gpt-5.6-luna` at low effort used the checkbox's post-change
callback for controlled state and rendered the status in an `aria-live` span.
The original grader missed the status and awarded zero checks. A replay with
the status locator fixed awarded two of three checks because the checkbox was
still enabled when the form reset. The current reference failure earns one of
three checks because it never reaches the unchecked state needed to
demonstrate a reset. Accepting the state request made all three checks pass in
the historical replay.

Anta baseline revision `c1addb2e44f9a5f44c8f62d6d4bd35cf8fdff10e`.
Inspect run `2026-12-01T08-04-27-00-00_anta-benchmark_asbJ7HTfYgVrZ86mPrYP3n.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) uses the post-change event to drive the
controlled checkbox. The initial state works. [Reference pass](fixtures/pass/)
handles the requested state and restores it on reset. An uncontrolled checkbox
with a status that follows the applied state and resets with the form can also
pass.

[Reset failure](fixtures/fail-reset/) toggles correctly and leaves the
controlled state unchecked on reset. [Callback variant](fixtures/fail-callback/)
reads the current event target and has the same post-change dependency as the
reference failure.
