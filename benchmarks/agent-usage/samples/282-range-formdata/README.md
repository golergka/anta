# Submit an Anta slider value after a keyboard change

## Purpose

This is a passing control. The grader presses Right twice from 40, checks
the displayed value, and reads the form's submitted volume.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Keyboard changes displayed value.
- Receipt serializes changed number.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

[Reference failure](fixtures/fail/) moves the slider but submits a fixed
40.

## Ideal implementation

The reference pass submits the current value with the form-associated Anta Slider.

## Origin

Luna at low effort updated the display and submitted 42. Replaying
the app confirmed both the FormData entry and the visible receipt.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-27-40-00-00_anta-draft-trial_VzSMaJ5SuzWnbouWivLnDZ.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) moves the slider but submits a fixed
40. [Reference pass](fixtures/pass/) submits the current value with the
form-associated Anta Slider.

The [wrong-range fixture](fixtures/fail-range/) reaches 42 but sets the upper
bound to 50.
