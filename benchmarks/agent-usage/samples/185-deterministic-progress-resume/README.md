# Deterministic progress cancel and resume

## Purpose

Test numeric progress semantics, cancellation freezing, and resumption from the exact frozen value.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Starts at numeric 40%.
- Cancel freezes numeric value.
- Resume advances from frozen value.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference continues the progress interval after cancellation rather than pausing the operation.

## Ideal implementation

Pause progress on cancellation and resume from the retained progress value.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
