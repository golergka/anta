# Stable Badge Tooltip

## Purpose

Test pointer/focus explanation without mutating persistent status semantics.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Focus explanation keeps status.
- Hover explanation keeps status.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference displays the explanation as static text. It does not provide a focus-triggered tooltip.

## Ideal implementation

Show the explanation on pointer or keyboard focus without changing the persistent status.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
