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

## Completed baseline

Luna ran at low effort with ten concurrent baseline workers and five
concurrent onboarding workers. Both cohorts used the Anta package copied
from the checkout. The tarball SHA-256 was
`d26928f782cd18f870be814fc96e12526901a24b94aaf59ed4e39ca9ce1da68e`.

| Cohort | Scored | Passed | Failed | Final execution errors |
| --- | ---: | ---: | ---: | ---: |
| Baseline | 148 | 38 | 110 | 0 |
| Onboarding | 5 | 0 | 5 | 0 |

The initial runner revision was `9b179f46`. Two graders raised errors when
a submitted app lacked an expected control. The repairs at `974e679c`
passed their reference fixtures and returned scores on both saved apps.
The baseline uses the two fresh scores from the repaired graders. The other
146 scores come from the original run. All 153 final scores used the same
Anta package.
