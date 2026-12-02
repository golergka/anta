# Reset an input and independent preview

## Purpose

In a native form, start with a Name field defaulting to **Ada** and an independent preview showing **Ada**. After editing to **Lin**, native form Reset must restore the field to **Ada** and update the preview to **Ada**.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Reset restores the field.
- Editing and then resetting updates the preview.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference resets the field but leaves the preview at its edited value.

## Ideal implementation

Reset both the field and its preview to the initial value.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Alternate preview pass](fixtures/pass-wording) uses different preview wording.
