# Commit only the focused inline draft

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

Expected failure: shared draft or form state commits both rows or discards the unfocused draft. Valid alternatives use independent per-row draft state.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

Valid alternatives are covered by the [alternate passing fixture](fixtures/pass-alternative).
