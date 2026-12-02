# Reset the draft and focus when reopening a dialog

## Purpose

This is a passing control. The grader opens an Anta editor, checks the field
and its focus, edits it, cancels, and reopens.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- First open focuses Name with the saved value.
- Cancel discards the draft and refocuses Name on reopen.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

[Reference failure](fixtures/fail/) loses the saved-value or focus behavior.

## Ideal implementation

The reference pass resets the field and focuses it on reopen.

## Origin

Luna at low effort passed both checks. The replay locates the Anta Input
through its rendered label and the shadow input it names.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-25-11-00-00_anta-draft-trial_n9UNT5TQgRqfavM2dZGfdf.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) loses the saved-value or focus behavior.
[Reference pass](fixtures/pass/) resets the field and focuses it on reopen.
