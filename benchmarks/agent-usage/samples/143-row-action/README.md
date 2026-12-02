# Keep row actions separate

## Purpose

Build a deployment list from an empty React app with **Staging** and **Production** rows. Clicking a row opens its details. Each row also has a separate Star action; starring a row must not open it or change the current detail.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Row activation opens details.
- Star does not change the current detail.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

Row click handlers catch bubbled Star clicks. Native buttons/links or accessible custom rows are valid.

## Ideal implementation

Keep Star activation separate from row activation so it does not change the detail.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
