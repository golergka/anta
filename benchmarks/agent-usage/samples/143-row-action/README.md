# Keep row actions separate

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

Expected failure: row click handlers catch bubbled Star clicks. Native buttons/links or accessible custom rows are valid.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Row pass](fixtures/pass-rows) uses clickable rows and row-local Star buttons.
