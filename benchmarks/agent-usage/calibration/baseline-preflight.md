# Baseline preflight

The benchmark builds Anta from the same checkout as the runner. The
benchmark branch restores the tracked library source, package docs, and build
inputs to match `main`. The branch adds benchmark files and Codex worktree
configuration.

A trial with a recovered historical package at `c1addb2e` was stopped.
It is kept in the local run history as an interrupted trial.

The execution audit read 110 Inspect files, which include copies of some
evaluations. It found 20 explicit sample errors.

- Seven were grader failures in the published baseline. The repairs in
  `8f5b8331` returned scores for all seven saved submissions.
- Seven were invocation errors or cancellations in current samples. Three
  occurred when one app server stopped. Two runs with the same Luna model
  and task settings later graded those samples. The others were a disconnect,
  an unsupported legacy model, and two companion cancellations.
- Six came from retired smoke runs, which used older login, proxy, or model
  settings.

The runner can resume with [Inspect retry](../runner/README.md#resume-an-interrupted-evaluation).
A dirty runner or a changed package or image invalidates the run identity.
