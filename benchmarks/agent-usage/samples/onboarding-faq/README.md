# Static help page

## Purpose

The reference failure preserves the required behavior with native controls.
It receives behavior credit.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

Check that the first answer starts closed. Check that pointer input opens and closes it. Reopen it with the keyboard. The page runs on static hosting.

## Expected failure

The reference failure preserves the scored behavior but fails the Anta use check.

## Ideal implementation

Use the evaluated package to provide the disclosure and support both pointer and keyboard interaction.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference pass](fixtures/pass/)
[Reference failure](fixtures/fail/)
