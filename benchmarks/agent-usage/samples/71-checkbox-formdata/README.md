# Submit repeated checkbox values

## Purpose

Start from a form headed **Digest settings** with a Submit button and an empty receipt area. Add Email, SMS, and Push checkboxes, all named `channel` with values `email`, `sms`, and `push`; Email starts checked. On submit, prevent navigation and show the checked channel values from FormData in the receipt. Keyboard toggling must be reflected.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Email starts checked.
- Receipt contains repeated values.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference hard-codes the receipt and omits the shared name from SMS. It does not submit all selected values.

## Ideal implementation

Give the checkboxes the shared form name and read all selected values from FormData.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

Add named repeated checkbox values and show an actual FormData receipt.
[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
