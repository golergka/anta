# Focus Cancel in a delete confirmation

## Purpose

In an empty React app, build a Delete draft action that opens a confirmation dialog. Put initial keyboard focus on Cancel. Escape closes the dialog and restores focus to Delete draft. Clicking outside the dialog can also close it.

[Context 20 prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader checks that a modal opens, Cancel receives initial focus, and Escape
closes the modal and restores focus to Delete draft.

## Expected failure

[Reference failure](fixtures/fail-focus/) lets the dialog container receive
initial focus.

## Ideal implementation

The reference pass directs initial focus to Cancel.

## Origin

Luna at low effort correctly opened the registered dialog and restored focus
after Escape. Initial focus remained on the dialog instead of Cancel. The
failure fixture reproduces the missing autofocus in isolation.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T06-58-32-00-00_anta-benchmark_bUdBeBB7dumxADZBJKn8Ad.eval`.

## Grader reference cases

[Reference failure](fixtures/fail-focus/) lets the dialog container receive
initial focus. [Reference pass](fixtures/pass/) directs initial focus to Cancel.
The [unregistered fixture](fixtures/fail/) fails to open the modal at all.
