# Static help page

## Purpose

The existing help page displays both FAQ entries as a static list. This task
tests installation and migration of both entries to interactive Anta controls
without changing the static hosting setup.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Both original question titles must be in visible, registered
  disclosures from the installed Anta package.
- **Behavior.** Build and serve the static app. Both original answers start
  collapsed. Verify that each question opens and closes its own answer with a
  pointer and with Tab and Enter.

## Expected failure

Native disclosures keep both interaction paths working but fail the Anta use
check. Migrating only one question also fails that check.

## Ideal implementation

Install Anta and use its disclosures for both existing question and answer
pairs. Either bundle or granular imports can support a static build.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference pass](fixtures/pass/)
[Reference failure](fixtures/fail/)

[Mixed disclosure reference](fixtures/fail-partial/) keeps both questions
interactive but migrates only one to Anta.

[Offscreen answer reference](fixtures/pass-offscreen/) keeps expanded answers
below the viewport until the reader scrolls.

[Offscreen answer reference](fixtures/pass-offscreen/) confirms expansion even
when the expanded answer text begins below the viewport.
