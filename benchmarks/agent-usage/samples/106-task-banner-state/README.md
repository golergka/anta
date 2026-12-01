# Banner action preserves task state

Test independent notification state while the underlying task list remains stable.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Expected failure

Retry mutates/removes the task list, or the notice disappears without showing the passed state.

## Valid alternatives

Controlled Banner or equivalent notification component with separate task and notice state.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
