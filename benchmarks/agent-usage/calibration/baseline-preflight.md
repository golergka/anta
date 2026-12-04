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

## December 4 reference runs

Both cohorts used Anta 0.3.39 and the runner at `0d790e64`. Both used the
same runtime image and package tarball with SHA-256
`5a67467c804560ffe96cf948000a37ed9f813d447f98ac38f25d6babc7318ccc`.
Luna ran at low effort with one scored attempt per sample. The regular run
used eight workers and the cue `Use anta.design.` The install and migration
run used four workers and the cue `Use Anta.`

| Cohort | Scored | Full pass | Anta use | Mean behavior | Execution errors |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Regular](https://golergka-anta-benchmark.static.hf.space/runs/2a7af8de7df598c695190049049b02b0ff71dfb217a17f3201de901f74497831/index.html) | 100 | 35 | 56 | 66.0% | 0 |
| [Install and migration](https://golergka-anta-benchmark.static.hf.space/runs/99d48a08e9238149f784c544f81bd4be123a65fe71fe7016987aa0f00c60a0f8/index.html) | 7 | 6 | 6 | 88.1% | 0 |

The FAQ submission installed the evaluated package. The Expander registration
check failed, and the controls did not expand with a pointer or keyboard.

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

Inspect records: [baseline](https://golergka-anta-benchmark.static.hf.space/runs/f94dd4b0d010a17724587374536a94c3cdee69b3eb2d8d7f72b8f84476027ec0/index.html),
[onboarding](https://golergka-anta-benchmark.static.hf.space/runs/1317cbc57cc617ee367f91544dbe923675569140e7ca40db4a4d0f202c4ff1cc/index.html),
and [repaired graders](https://golergka-anta-benchmark.static.hf.space/runs/d186588c83ad073594f186ed71beda7bf1ee7f1389be871f03e9b8fb13b1e55a/index.html).

## Grader audit

The audit scored 86 saved baseline submissions and one onboarding submission
in the original runtime image with the original Anta package. The baseline
selection includes the original grader errors, zero scores, and samples with
grader changes. Navigation timeouts were retried separately. The Inspect
records above keep the scores from their original runs.

| Saved submission | Archived behavior | Replayed behavior | Finding |
| --- | ---: | ---: | --- |
| [Checkbox FormData](https://github.com/golergka/anta/tree/8f0927dc3488c0613bfda89044bc2ea943ce382b/benchmarks/agent-usage/samples/71-checkbox-formdata) | 0 | 2/3 | The form submitted the expected values and supported the keyboard path. Its initial state failed. |
| [Search combobox](https://github.com/golergka/anta/tree/8f0927dc3488c0613bfda89044bc2ea943ce382b/benchmarks/agent-usage/samples/72-search-combobox) | 0 | 1 | Filtering, Escape, and Enter worked. The grader had assumed specific summary text. |
| [Dismiss on save](../samples/160-committed-dismiss/) | Execution error | 0 | The original app lacked the visible notice and its dismiss control. The repaired-run record shows a separate submission. |
| [Repository URL](https://github.com/golergka/anta/tree/8f0927dc3488c0613bfda89044bc2ea943ce382b/benchmarks/agent-usage/samples/163-composite-url-field) | Execution error | 1 | Chromium exposed the required accessible name and description, and the clear action worked. |
| [Cancel and resume indexing](https://github.com/golergka/anta/tree/8f0927dc3488c0613bfda89044bc2ea943ce382b/benchmarks/agent-usage/samples/185-deterministic-progress-resume) | 2/3 | 1 | A controlled clock let the grader observe the initial value before progress advanced. |
| [Reset a name field](../samples/190-input-reset/) | 0.5 | 1 | The form and preview reset correctly with different preview wording. |
| [Onboarding upload](../samples/onboarding-upload/) | 0.75 | 1 | The upload showed progress as text and supported both retry paths. Its Anta-use score remained 0. |
