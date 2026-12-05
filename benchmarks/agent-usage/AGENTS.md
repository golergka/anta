# Write benchmark samples

From the repository root, run `pnpm format:benchmark` after editing benchmark
JavaScript, TypeScript, or CSS. The `pnpm lint` command checks their formatting.

## Find the production failure

1. Read the original request, agent transcript, and source revision. Record the
   Anta version, the decision the agent made, and its visible or source-level
   consequence. Record which files, examples, and APIs the agent used. Label
   any explanation that the evidence does not establish.
2. Define the failure class by the decision and its consequence. For example, an
   Anta callback sends an event to a consumer that expects a value. Another
   component can exercise that class if it exposes the same mistake.
3. Record the failure, the outcomes that still worked, and valid alternatives in
   the sample's private `README.md`. Do this before writing the grader.

## Write the task

- Put all files for a sample in `samples/<id>/`. Put the default task in `prompt.md`.
  Put each variant in `contexts/<level>/prompt.md`. A sample with only variants
  can omit the default prompt. Commit a sample after both reference checks pass
  and its role in a cohort is documented. Keep unfinished work outside this
  benchmark directory.
- For each runnable sample, record its tested failure classes in
  `samples/failure-classes.json`. Use the [class definitions](samples/FAILURE-CLASSES.md).
  Assign a class when a grader or fixture can establish a library-use mistake.
  Use `onboarding` if the sample tests installation, imports, styles, or registration.
  Mark application behavior separately.
- Start with the smallest greenfield task that preserves the production decision.
  Keep the request's level of detail. Remove unrelated screens, branding, and
  requirements.
- Describe the interface and observable behavior in product terms. Use names
  such as “date picker” or “status badge.” Leave Anta component and API choices
  open. Keep package names out of regular task prompts. For the `onboarding`
  cohort, ask the agent to install `@antadesign/anta`. Keep Anta
  component names, failure hints, and grader rules out of every task prompt.
  If a context level changes what the agent sees, add it. If saved results
  reference a historical level, keep it.
- Keep the Anta cue in the runner's shared developer instructions.
- If the task requires existing app code, use `starter/src/`. Run regular
  samples with starters in `existing-project` or `baseline`. Keep private files
  outside the starter.
- Use `starter/project.json` to name an existing app. Set `name` to a lowercase
  package name with hyphens between words. Set `title` to the browser title.
  Base both names on the existing app. Keep sample IDs, component choices, and
  expected fixes out of both names. Greenfield samples use `starter-project`.

## Set up Anta for the task

| Task intent | Starting state | Set `setup` in the catalog |
| --- | --- | --- |
| Component choice or contract | The runner preloads Anta and its styles. The agent builds the interface. | Omit it. Set `preconfigured` if the sample also has a historical onboarding failure. |
| Onboarding with Anta installed | The agent sets up Anta or works with the existing starter. | Omit it to accept a working route. |
| Required import route | The agent installs or uses Anta via the route in the task. | Set `bundle` or `granular`. |
| Onboarding with installation | Anta is absent. The agent installs it from the benchmark registry. | Set a route only if the task requires one. |

The onboarding cohort includes two installation tasks that start with an empty
Vite React app. One asks for a production build. The other asks for a clean
`npm ci` install. Both require a runtime dependency and an empty app.

The five migration tasks start with existing apps that use native markup
without Anta. Two migration tasks require a specific Anta import route.

For an installation task without an interface, check the dependency separately
from the app behavior. The runner checks the installed package against the
benchmark checkout.

Use `samples/failure-classes.json` for the optional setting. Keep the setup
constant across variants of one sample. Leave the UI empty for greenfield tasks.
When the route is the task, state the requirement without giving import paths.
Add a working fixture that uses the other route and fails the source score.
Use the shared route check for the source score.

## Write the sample description

If a sample investigates documentation discovery, add optional targets to
`samples/<id>/doc-targets.json`. Use topic IDs from the [shared catalog](runner/doc-sections.json).
Choose a topic that describes the guidance the sample investigates.
If a guide moves or a heading changes, add the new location to the catalog.
Keep the old location so past packages can still resolve the topic.
Read the matched line ranges to see which part of the section the agent received.
See the [toolbar targets](samples/onboarding-toolbar/doc-targets.json).

Use the following headings in this order in every sample's `README.md`:

1. **Purpose**: Explain the decision or behavior the sample tests. Link to each
   agent task and to the grader.
2. **Scoring**: Describe each behavior, library-use, and source check that
   affects the score. Distinguish diagnostics from scored checks. When the
   reason for a check is unclear, explain briefly what it reveals about Anta
   use. Link to Anta documentation when it clarifies the contract.
3. **Expected failure**: Describe the mistake and its observable consequence.
   Record any outcomes that still work. Identify a control as a control.
4. **Ideal implementation**: Describe a valid solution and other accepted
   alternatives. Do not imply that one implementation is mandatory unless the
   grader requires it.
5. **Origin**: Link to the production evidence and explain the connection to
   this sample. If the origin is not established, say so; do not invent it.
6. **Grader reference cases**: Link the reference failure and pass fixtures.
   Explain what each fixture demonstrates. Link other fixtures when relevant.

Use the sample title as the level-one heading and these headings at level two.
Preserve existing evidence and links when updating a description. Check the
prompt, grader, and fixtures before describing their behavior. Record uncertainty
when the evidence does not establish a claim. Keep calibration records outside
sample descriptions, as described in **Run and refine the sample**.
Keep existing calibration notes when they are the only record of a trial.
Run `python3 -m unittest discover -s benchmarks/agent-usage/runner/tests -p test_sample_descriptions.py`
to check the headings and local links.

## Write and test the grader

The shared browser checks cover browser errors, registration, styles, and tokens.
They fail behavior in every setup mode. Preconfigured samples also record setup
failures under Anta use and diagnostics. Do not repeat these checks in samples.

The shared renderer spy reports configuration failures as Anta use. The
grader records the Anta instance, its observed factory, and the active
renderer in `diagnostics.rendererConfiguration`. The Next.js build report
appears under `prerender`. Insufficient evidence does not change the score.

1. Describe the shortest browser or source check for each outcome in the
   sample's `README.md`. Ask a reviewer to identify plausible false passes and
   false failures before implementing a check with ambiguous criteria.
2. Grade every requested product outcome. Score implicit requirements when
   they matter to correct Anta use and follow from the starter, available docs,
   or standard engineering practices. Record other observations as diagnostics.
   Define separate `behavior` and `use` functions in new graders.
   Give each behavior check a unique name. Wait for the resulting UI state.
   Use `requireAnta(locator, tag, description)` for visible Anta elements.
   It checks presence, registration, and provenance.
   For other Anta-use checks, use `requireUse(message, test)`.
   Give each failed check a message that names the missing control, registration,
   style, or relationship. A use score of `false` without a message is invalid.
   Do not return a direct `isAnta()` result as the use score.
   Use `requireSource(message, test)` for other source requirements.
   For onboarding alternatives, pass a failure message to `uses(names, message)`.
   Run independent checks before combining their results with `every(Boolean)`.
   Record all independent failures, even when the first check fails.
   Do the same for shared setup and import-route checks.
   Give valid alternatives full credit.
3. Link two integration fixtures as **Reference failure** and **Reference pass**.
   Keep both links in the sample's `README.md`. Put app source and expected
   scores in each fixture. The failure fixture must preserve the outcomes that
   still work. Add fixtures for valid alternatives, simultaneous failures, and
   distinct causes with the same symptom. Include a behavior pass that fails
   Anta use.
4. Run both fixtures through the production grader. If a live grade disagrees
   with the submission, replay the saved app before changing the prompt.
   [Grader test command](runner/README.md#test-the-graders-without-inference)

### Check for grading bias

- For each check, identify the requirement that justifies its labels, roles,
  structure, and actions. Use the prompt, starter, docs, or standard engineering
  practice as described above. Accept equivalent controls when the requirement
  leaves the implementation open.
- If the grader supports different implementations, add a fixture that uses a
  different structure or control. Link it from the sample README.
- If one requirement can fail while another still works, assert both results
  in a partial-failure fixture. Assert each affected named check in `steps`.
- If an action changes state needed by another check, start that check with
  fresh state. Use the browser clock when the prompt specifies precise timing.
- If a variant adds a requirement, use `ANTA_GRADER_CONTEXT_LEVEL` in the
  grader. Use `context_level` in the fixture's `expected.json` to test a variant
  other than the baseline. Test the simpler variant too.

### Classify grading failures

Treat each app assumption as a requirement to check. Place actions and
observations in a named `check` that returns a boolean. A missing required
control fails the sample. Let the shared grader handle action timeouts and
ambiguous controls. Keep browser and server setup outside scored checks.
Use the runner's `reload` or `navigate` helper when a check needs navigation.

Use a locator that matches what the requirement names. Keep the action test
and the accessibility test separate when they measure different outcomes.
A fallback locator can exercise behavior. It gives no credit for the
required accessible name, role, or description.

If one check blocks later behavior, record the failed prerequisite. Keep
the dependent requirements in the score. Use `note('blockedChecks', ...)` to
map each blocked check name to its failed prerequisite.

Let unexpected exceptions reach Inspect as execution errors. Examples
include an invalid selector, a programming error, and a browser that
cannot start. Avoid broad catches around grader logic. Use the passing
reference to check that the grader can find and exercise the control.

## Run and refine the sample

Run evaluations from `benchmarks/agent-usage/runner`.
Use `uv run --locked python run.py eval` and supply a human-readable `--name`.
Use the log directory that the runner creates by default.
Pass `--log-dir` when the task needs a specific output location.
Use `--tags` for labels that group runs.
See the [runner README](runner/README.md) for setup and examples.

Publish benchmark runs to the configured Hugging Face Space by default.
Use `--no-publish` only for a specific reason. State that reason in the run report.

1. Use Luna for benchmark submissions. Use Sol or Terra for review as requested.
   Ask before running a different submission model.
2. Read the coding transcript and submitted source in Inspect. Record the
   prompt variant, model, effort, Anta revision, and run link in a calibration
   record outside the sample descriptions. Record a target failure, partial match, different failure,
   pass, or execution error. A fixture shows what the grader detects. A fresh
   submission shows what the task elicits.
3. If the agent passes or fails for another reason, find the decision it made
   differently. Compare the API and examples it read with the original
   revision. Change one factor per variant and run independent variants in
   parallel.
4. Restore context from the nearest dependency outward. Start with a caller,
   neighboring control, or state transition that matters to the decision.
   Keep each layer only while it tests a specific explanation. For example, add
   a live preview to expose the value that a form stores. If another task poses
   the same decision with less context, try that task.
5. If a run demonstrates the target failure, save its source and run link.
   Record whether it repeats the original instance or demonstrates the same
   class in another task. Keep passes as controls or evidence of a miss.
6. To estimate a reproduction rate, freeze the prompt, environment, grader,
   model, and effort. Count all completed attempts and record execution errors
   separately. A single observed failure establishes occurrence.

When the user sets a Docker disk limit, measure host allocation above idle.
Include builds, caches, and container writes. Leave room for writes during
cancellation.
