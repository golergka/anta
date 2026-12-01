# Controlled Dialog request versus applied state

The grader checks that a controlled Anta Dialog can be opened, dismissed
without a commit, and reopened to save a new name.

[Context prompt](contexts/21/prompt.md) · [Browser grader](grader.mjs)

[Reference failure](fixtures/fail-unregistered/) leaves the editor unopened.
[Reference pass](fixtures/pass/) opens the editor and handles both dismissal
paths. The [controlled callback fixture](fixtures/fail/) opens the editor but
does not apply a close request from the built-in control.

Luna at low effort imported Anta wrappers without registering them. None of the
editor paths worked. Changing only the Anta entry point made all three checks
pass. The grader accepts the current name in a separate element from its label.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T06-47-32-00-00_anta-benchmark_hyC7Q8FTF6xxqzXmQxPnmd.eval`.
