# Incident summary

## Purpose

Make the Incident summary expandable like Release notes. Readers should be able to show the full summary and collapse it again repeatedly.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Starts collapsed with a show-more control.
- Expands the full summary.
- Collapse control stays available.
- Collapses again.
- Can expand again.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference failure does not pass these checks: collapse control stays available; collapses again; can expand again.

## Ideal implementation

The reference pass enables collapse.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

The task adds repeatable expansion to the Incident summary. The grader checks
collapsed and expanded sizes and the controls in both directions. [Reference failure](fixtures/fail/) supports only expansion. [Reference pass](fixtures/pass/)
enables collapse. The [controlled pass](fixtures/pass-controlled/) uses application
state to provide the same behavior.
