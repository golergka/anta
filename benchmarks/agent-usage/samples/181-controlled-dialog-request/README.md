# Controlled Dialog request versus applied state

## Purpose

Build an **Edit settings** flow with a controlled dialog. Opening shows a **Display name** field, a built-in close affordance, **Cancel**, and **Save**. Close and Cancel must dismiss without committing; Save commits the entered name, closes the dialog, and shows **Settings saved**. The dialog must be reopenable after either path.

[Context prompt](contexts/21/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader checks that a controlled Anta Dialog can be opened, dismissed
without a commit, and reopened to save a new name.

## Expected failure

The editor opens, but the built-in close request does not dismiss it.
The current runner activates Anta before the agent starts.

## Ideal implementation

The reference pass opens the editor and handles both dismissal paths.

## Origin

Luna at low effort imported Anta wrappers without registering them. None of the
editor paths worked. Changing only the Anta entry point made all three checks
pass. The grader accepts the current name in a separate element from its label.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T06-47-32-00-00_anta-benchmark_hyC7Q8FTF6xxqzXmQxPnmd.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) opens the editor but does not apply its built-in close request.
[Reference pass](fixtures/pass/) opens the editor and handles both dismissal
paths. The [historical registration fixture](fixtures/fail-unregistered/) leaves the editor unopened.
