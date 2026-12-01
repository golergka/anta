# Reset the draft and focus when reopening a dialog

This is a passing control. The grader opens an Anta editor, checks the field
and its focus, edits it, cancels, and reopens.

[Reference failure](fixtures/fail/) loses the saved-value or focus behavior.
[Reference pass](fixtures/pass/) resets the field and focuses it on reopen.

Luna at low effort passed both checks. The replay locates the Anta Input
through its rendered label and the shadow input it names.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-25-11-00-00_anta-draft-trial_n9UNT5TQgRqfavM2dZGfdf.eval`.
