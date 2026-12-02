# Upload retry

## Purpose

Check the file name, progress indicator, and completion after pointer and keyboard retries. The full bundle is the documented default. A working granular setup earns the same grade.

The reference failure preserves the required behavior with native controls.
It receives behavior credit.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- File and progress.
- Pointer retries upload.
- Keyboard retries upload.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference failure preserves the scored behavior but fails the Anta use check.

## Ideal implementation

Use the evaluated package and support pointer and keyboard retries. Full-bundle and working granular imports are valid.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference pass](fixtures/pass/)
[Reference failure](fixtures/fail/)

[Text progress reference](fixtures/pass-percent/) reports progress as a visible
percentage.
