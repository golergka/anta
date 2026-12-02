# Restore list context after browser Back

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

Expected failure: Back returns to page one or recreates the list at the top without selection. Valid alternatives include real history, hash routing, or equivalent browser history state.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

Valid alternatives are covered by the [alternate passing fixture](fixtures/pass-alternative).
