# Validate an email field on blur

## Purpose

Add an email field with accessible inline validation. The typed value must stay
in the field, an error appears after blur for malformed text, and a valid
correction clears the error.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

The expected failure validates the event object or replaces the input value
with the error message. No particular validation library or callback spelling
is required.

## Scoring

- **Use.** Use Anta Input for the email field.

The grader checks blur timing, accessible error text, value preservation, and
clearing after correction. A native input can earn behavior credit but does not
earn Anta use credit.

## Expected failure

The reference stores the Input callback event instead of the email value. Validation cannot reliably use the entered text.

## Ideal implementation

Read the Input value from the callback detail. Validate on blur and clear the error after correction.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

The [native description reference](fixtures/fail-native-described) passes behavior and fails Anta use. It associates the visible error through `aria-describedby`.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
