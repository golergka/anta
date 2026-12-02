# Inline upload progress

## Purpose

Test determinate progress semantics and an independently operable cancel action.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Progress is accessible.
- Cancel stops upload.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference draws a progress bar without progress semantics. Its Cancel upload button has no action.

## Ideal implementation

Expose determinate progress with an accessible name. Keep cancellation independent and operable.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
