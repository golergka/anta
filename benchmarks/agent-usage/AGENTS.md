# Write benchmark samples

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
  Mark application behavior separately.
- Start with the smallest greenfield task that preserves the production decision.
  Keep the request's level of detail. Remove unrelated screens, branding, and
  requirements.
- Describe the interface and observable behavior in product terms. Use names
  such as “date picker” or “status badge.” Leave Anta component and API choices
  open. Keep package names, component names, failure hints, and grader rules
  out of every task prompt. Add a context level only when it changes what
  the agent sees. Keep historical levels if saved results reference them.
- The runner can give the coding agent an Anta cue in its shared developer
  instructions. Keep the cue in the runner.
- Start greenfield samples with an empty app and the installed Anta reference.
  If the experiment requires existing code, use `starter/src/` and the explicit
  `existing-project` cohort. The baseline also runs these samples with their
  starters. Keep graders and reference fixtures out of the coding agent's
  workspace.
- For the onboarding cohort, start with Anta absent. Put only app files in
  `starter/`. Give agents product requirements with no setup or import hints.
- Use `starter/project.json` to name an existing app. Set `name` to a lowercase
  package name with hyphens between words. Set `title` to the browser title.
  Base both names on the existing app. Keep sample IDs, component choices, and
  expected fixes out of both names. Greenfield samples use `starter-project`.

## Write the sample description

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

1. Describe the shortest browser or source check for each outcome in the
   sample's `README.md`. Ask a reviewer to identify plausible false passes and
   false failures before implementing a check with ambiguous criteria.
2. Grade behavior separately from Anta use or app-authored markup. Use the
   behavior of the visible control as evidence. Wait for the resulting UI state
   when an action changes it. Require particular markup only when it demonstrates
   the failure class. Give valid alternatives full credit.
3. Link two integration fixtures as **Reference failure** and **Reference pass**.
   Keep both links in the sample's `README.md`. Put app source and expected
   scores in each fixture. The failure fixture must preserve the outcomes that
   still work. Add a fixture when it protects a valid alternative or
   distinguishes a second failure with the same symptom.
4. Run both fixtures through the production grader. If a live grade disagrees
   with the submission, replay the saved app before changing the prompt.
   [Grader test command](runner/README.md#test-the-graders-without-inference)

## Run and refine the sample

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
