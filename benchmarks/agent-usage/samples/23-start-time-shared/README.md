# Start time with a shared draft handler

## Purpose

Check that the Start time field loads from the shared draft and saves edits in `HH:mm` format.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Initial time.
- Save edited time.

Anta use accepts Anta InputTime or Anta Input for Start time.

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
