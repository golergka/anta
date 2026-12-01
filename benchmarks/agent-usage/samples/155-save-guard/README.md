# Guard a pending save action

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

Expected failure: rapid activation creates duplicate records or leaves Save enabled during the pending operation. Valid alternatives use a disabled state and deterministic per-action completion.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
