# Start time

## Purpose

The starter uses InputDate, whose value callback receives the date first.
InputTime instead sends an event first and the value in the second argument.
Copying the date handler stores an event and causes a runtime error.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Initial time.
- Save edited time.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference copies the InputDate handler. It stores the InputTime event instead of the time value.

## Ideal implementation

The reference pass uses the value from the second argument.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail/) copies the handler. [Reference pass](fixtures/pass/)
uses the value from the second argument. The grader edits the time and checks the
saved draft.
