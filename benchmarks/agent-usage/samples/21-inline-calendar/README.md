# Inline calendar

## Purpose

The starter uses a controlled InputDate. Copying its `onValueChange` handler to
controlled Calendar leaves its selection unchanged. Calendar requests controlled
changes through `onStateChange` instead.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Initial draft.
- Picking a date updates the draft.
- Picked date stays selected.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference failure does not pass these checks: picking a date updates the draft; picked date stays selected.

## Ideal implementation

The reference pass applies the requested date.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail/) copies the callback. [Reference pass](fixtures/pass/)
applies the requested date. The grader checks the draft and the selected day.
