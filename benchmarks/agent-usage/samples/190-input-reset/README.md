# Reset an input and independent preview

## Purpose

Check that native form reset restores the original Name value in both the field and its independent preview.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Reset restores the field.
- Editing and then resetting updates the preview.

Anta use requires the Name field to be an Anta Input.

## Expected failure

The reference resets the field but leaves the preview at its edited value.

## Ideal implementation

Reset both the field and its preview to the initial value.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Alternate preview pass](fixtures/pass-wording) uses different preview wording.
