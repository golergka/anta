# Anta agent usage benchmark

The ten standalone samples cover Anta component choice, component APIs, and interface behavior. The benchmark also includes contextual tasks. They grew out of Anta Design Exploration, which used Anta 0.3.38. The benchmark tests the local Anta package from the revision under test. [Exploration findings](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/benchmarks/anta-agent-findings.md)

## Sample layout

Each [sample](samples/) owns its agent-facing `prompt.md`, private `README.md`, browser grader, and reference fixtures. Optional `contexts/<level>/` directories hold a variant prompt and its starter source. The [two-view sample](samples/01-two-views/) shows the layout.

The runner sends the selected prompt to the model. The grading notes and reference fixtures stay on the host during inference.

## Run the benchmark

Follow the [runner setup and commands](runner/README.md). Each sample runs in a fresh React and TypeScript starter with a read-only copy of Anta, its docs, types, and source. The agent receives a common request to build with the installed Anta design system, followed by the sample’s `prompt.md`. The grader keeps the scoring rules and expected failure.

Pin the starter, browser, model, and Anta commit when you compare runs. Keep the exploration project and other Anta versions out of the worker.

Use the [calibrated cohorts](runner/README.md#run-the-calibrated-cohorts) to run observed failure reproductions and correct-behavior controls separately.

## Read the scores

- **Benchmark result** passes when the submission earns full credit on every applicable score.
- **Behavior** measures the requested layout, visible output, and interactions. Each check earns partial credit.
- **Use** checks whether the displayed controls use the expected Anta component or public region, where the sample defines one.
- **Source** checks for empty app-authored layout or decoration elements in the samples that define it.

The sample grid puts **Result** first. It shows `C` for pass or `I` for fail. **Sample Status** tracks completion and execution errors. Inspect records each check and any diagnostics. Submitted source and the detailed grade stay in the local artifact directory. Use fresh repeats when you estimate how often an expected failure occurs.

## Turn a production failure into a sample

1. Find the original request, agent transcript, and source revision. Record what the agent read, wrote, tested, and later corrected. Distinguish observed actions from possible explanations.
2. Write the sample before the grader. Describe the user task, the specific mistake, its consequences, and valid alternatives. Keep grading details outside the agent prompt.
3. Extract the smallest user task that leaves the original decision open. Remove product names, neighboring panels, and unrelated requirements. Match the original request’s level of detail. Keep behaviors that the original request left implicit in the private grading notes.
4. Link a reference failure and a reference pass from the sample document. Each directory contains the implementation and the expected grade. Run both through the production grader.
5. Run Luna and read its transcript alongside the grade. Record exact matches, partial matches, unrelated failures, and passes. A failing reference fixture checks the grader. Only a fresh submission can demonstrate that the task elicits the mistake.
6. If Luna avoids the mistake, inspect the transcript. Restore one detail from the nearest relevant context, such as the caller that consumes the value. Work outward one layer per trial. Keep a layer only when the evidence supports its inclusion. Leave worked examples of the scored decision out of the starter.
7. Before reporting a reproduction rate, freeze the prompt, starter, grader, package, and model. Run fresh attempts and report the count, including passes.
