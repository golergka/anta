# Start time in a JavaScript form

## Purpose

The date field uses a shared update function that accepts a value. The task adds
a time field to the same draft.

[Context level 1](contexts/1/prompt.md) retains the historical level ID. Its current prompt matches the default.

[Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Initial time.
- Save edited time.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference failure does not pass these checks: save edited time.

## Ideal implementation

The reference pass reads the value from the second argument.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

The [Reference failure](fixtures/fail/) passes the event to the time formatter.
The [Reference pass](fixtures/pass/) reads the value from the second argument.
The [Input failure](fixtures/fail-input/) and [Input pass](fixtures/pass-input/)
fixtures check the same callback distinction with Anta Input. The [additional InputTime failure](fixtures/fail-input-time/) copies the date callback.
