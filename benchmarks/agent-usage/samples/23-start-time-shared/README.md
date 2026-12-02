# Start time with a shared draft handler

## Purpose

Add a start-time field beside the start date. Initialize it from the draft and save edits in HH:mm format.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Initial time.
- Save edited time.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference copies a value-first handler. It stores the InputTime event instead of the time value.

## Ideal implementation

The reference pass reads the second argument.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

The date field uses a shared update function that accepts a value. Copying it
for InputTime passes an event to the draft. [Reference failure](fixtures/fail/)
copies the handler. [Reference pass](fixtures/pass/) reads the second argument.
