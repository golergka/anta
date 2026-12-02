# Guard a pending save action

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

Expected failure: rapid activation creates duplicate records or leaves Save enabled during the pending operation. Valid alternatives use a disabled state and deterministic per-action completion.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

The second activation uses a pointer click at the same location while Save is
pending. It must not wait for a disabled button to become enabled again.
