# Anta agent usage benchmark

The standalone samples cover Anta component choice, component APIs, and interface behavior. The benchmark also includes contextual tasks. They grew out of Anta Design Exploration, which used Anta 0.3.38. The benchmark tests the local Anta package from the revision under test. [Exploration findings](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/benchmarks/anta-agent-findings.md)

## Sample layout

Each [sample](samples/) has a private `README.md`, a browser grader, and
reference fixtures. The agent-facing prompt is in `prompt.md` or
`contexts/<level>/prompt.md`. The [two-view sample](samples/01-two-views/) shows the layout.

The runner sends the selected prompt to the model. The grading notes and reference fixtures stay on the host during inference.

## Run the benchmark

Follow the [runner setup and commands](runner/README.md). The baseline includes
empty React apps and existing-project starters. Both receive the local Anta
package and its reference files. The separate `onboarding` cohort starts
without Anta. The [setup policy](AGENTS.md#set-up-anta-for-the-task) determines
whether the runner activates Anta before the agent starts.

Record the prompt, starter, setup policy, browser, model, effort, and Anta
commit. Change only the factor under test.
The [library experiment journal](calibration/library-experiment-journal.md) links candidate commits and results.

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
seven onboarding tasks. Two start with an empty app and ask for installation.
Five start with an existing app and ask for a migration to Anta. Two of the
migrations require a specific import route. [Onboarding tasks](runner/README.md#run-the-install-and-migration-samples)

Before you add cases to a cohort, read the [recorded library failures](samples/README.md).

## Read the scores

- **Behavior** is the headline score. It measures outcomes such as a successful build, visible output, and interactions.
- **Full pass** requires full credit on all applicable scores.
- **Anta use** checks outcomes such as an installed dependency, displayed Anta controls, or public regions.
- **Source** checks requirements such as a specified import route or markup constraint.

**Sample Status** records execution. Open **Scoring** for the grade, reasons,
and submitted source. On the sample list, use **Browse by failure class** to
find samples that can expose the same mistake.

## Turn a production failure into a sample

Follow the [sample authoring rules](AGENTS.md). Find past trials and their
Inspect links in the [sample records](samples/README.md).
