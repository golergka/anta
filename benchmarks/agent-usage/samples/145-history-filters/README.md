# Restore applied filters with browser history

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

Expected failure: history is pushed on every keystroke or Back/Forward changes the URL without restoring results. Query/hash history and equivalent state are valid; only Apply should push.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Alternate pass](fixtures/pass-alternate) uses different option values and result wording.
