# Composite field label and description

## Purpose

Test accessible name/description composition alongside an independent clear action.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Accessible name and description are present.
- Clear removes only value.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference does not associate the hint with the field. Its clear button does not clear the value.

## Ideal implementation

Associate the field with its label and description. Clear only the URL value when the user activates Clear.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
