# Focus Cancel in a delete confirmation

The grader checks that a modal opens, Cancel receives initial focus, and Escape
closes the modal and restores focus to Delete draft.

[Reference failure](fixtures/fail-focus/) lets the dialog container receive
initial focus. [Reference pass](fixtures/pass/) directs initial focus to Cancel.
The [unregistered fixture](fixtures/fail/) fails to open the modal at all.

Luna at low effort correctly opened the registered dialog and restored focus
after Escape. Initial focus remained on the dialog instead of Cancel. The
failure fixture reproduces the missing autofocus in isolation.

[Context 20 prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T06-58-32-00-00_anta-benchmark_bUdBeBB7dumxADZBJKn8Ad.eval`.
