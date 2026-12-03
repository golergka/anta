# Contact channel preview

## Purpose

Check that the contact preview tracks the selected channel.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Starts with email.
- Selects sms.
- Reset restores email.

Anta use requires an Anta RadioGroup for the contact options.

## Expected failure

The reference failure does not pass these checks: selects sms.

## Ideal implementation

The reference pass updates the preview on selection and reset.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

The task adds a live channel preview to an existing form. The grader changes the
selection and resets the form. [Reference failure](fixtures/fail/) uses a
post-change callback for controlled selection. [Reference pass](fixtures/pass/)
updates the preview on selection and reset. The [reset failure](fixtures/fail-uncontrolled-reset/)
keeps the selection uncontrolled but leaves the preview stale after reset.
The [controlled reset failure](fixtures/fail-controlled-reset/) ignores a reset
request with no selected value.
