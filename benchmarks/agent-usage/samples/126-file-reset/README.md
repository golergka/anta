# Reset and reselect a local file

## Purpose

Start from an avatar form with a local file input, preview, and Reset. Selecting the provided local image must show its filename and preview. Reset must clear the actual input and preview so selecting the same file again produces a fresh preview. Do not upload the file.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- File shows preview.
- Reset clears the input and restores a fresh preview on reselection.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference clears the preview but leaves the file input value intact. Reselecting the same file does not produce a new change event.

## Ideal implementation

Clear both the preview and file input value on reset so the same file can be selected again.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
