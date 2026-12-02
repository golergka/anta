# Live form alert preservation

## Purpose

Test assertive announcement semantics while preserving independently filled form data.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Alert is assertive and preserves fields.
- Valid correction clears alert.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference always shows a plain paragraph instead of announcing a validation error on submission.

## Ideal implementation

Announce validation errors and preserve the values entered in the other fields.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
