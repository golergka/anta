# Save a draft with Enter and publish explicitly

## Purpose

This is a passing control. The existing form has an Anta Input editing the
title. Enter saves it as a draft. The Publish action submits a separate
intent using the edited title.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Enter uses default draft submitter.
- Explicit publish remains publish.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

[Reference failure](fixtures/fail/) fails to submit the draft from Enter.

## Ideal implementation

The reference pass sends the correct submitter for each action.

## Origin

Luna at low effort preserved the two submit intents and passed both checks.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-34-52-00-00_anta-draft-trial_BkyNHsZyjsKNbyaN2qknix.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) fails to submit the draft from Enter.
[Reference pass](fixtures/pass/) sends the correct submitter for each action.
