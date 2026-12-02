# Anta agent usage benchmark

The standalone samples cover Anta component choice, component APIs, and interface behavior. The benchmark also includes contextual tasks. They grew out of Anta Design Exploration, which used Anta 0.3.38. The benchmark tests the local Anta package from the revision under test. [Exploration findings](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/benchmarks/anta-agent-findings.md)

## Sample layout

Each [sample](samples/) has a private `README.md`, a browser grader, and
reference fixtures. The agent-facing prompt is in `prompt.md` or
`contexts/<level>/prompt.md`. The [two-view sample](samples/01-two-views/) shows the layout.

The runner sends the selected prompt to the model. The grading notes and reference fixtures stay on the host during inference.

## Run the benchmark

Follow the [runner setup and commands](runner/README.md). Greenfield samples run in a fresh, empty React and TypeScript app. The `existing-project` cohort supplies app code. The `baseline` cohort also includes these samples with their starters. Both types receive a read-only copy of Anta, its docs, types, and source. The separate `onboarding` cohort starts without Anta. The agent receives the selected `prompt.md` as its task. The sample README describes the expected failure.

When you compare runs, pin the starter, browser, model, reasoning effort, and Anta commit. Keep the exploration project and other Anta versions out of the worker.

Use the [calibrated cohorts](runner/README.md#run-the-calibrated-cohorts) to run observed failure reproductions and correct-behavior controls separately.

## Baseline and current coverage

The [published Luna baseline](https://golergka-anta-benchmark.static.hf.space/runs/b9db1a4472c5d13cf3d23fb8d6df1b617ab5247dcb84053e0fa3526ac9d775a8/index.html)
used Anta 0.3.39 at revision `c1addb2e`. Inspect recorded 117 samples.
Of those, 110 reached grading and seven had grader errors. The repaired
graders gave all seven saved submissions full behavior credit in a local
replay with the prepared Anta 0.3.39 package at `e1296083`.
The published run remains a historical baseline. A later [baseline](calibration/baseline-preflight.md#completed-baseline)
covers 148 samples and five onboarding samples. The current suite requires Anta
use and excludes application-only samples. Its results are not directly
comparable with those historical scores. Repeat trials remain postponed.

The runnable suite includes greenfield tasks, existing-project tasks, and
five [install and migration tasks](calibration/onboarding-2026-12-01.md).
See the [recorded library failures](samples/README.md) before adding cases to a cohort.

## Read the scores

- **Benchmark result** passes when the submission earns full credit on every applicable score.
- **Behavior** measures the requested layout, visible output, and interactions. Each check earns partial credit.
- **Use** checks whether the displayed controls use the expected Anta component or public region.
- **Source** checks for empty app-authored layout or decoration elements in the samples that define it.

The sample grid puts **Result** first. It shows `C` for pass or `I` for fail. **Sample Status** tracks completion and execution errors. Inspect records each check and any diagnostics. Submitted source and the detailed grade stay in the local artifact directory. Use fresh repeats when you estimate how often an expected failure occurs.

## Turn a production failure into a sample

Follow the [sample authoring rules](AGENTS.md). Find past trials and their
Inspect links in the [sample records](samples/README.md).
