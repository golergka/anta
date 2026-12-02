# Preserve values through a validated two-step form

## Purpose

Start from a two-step onboarding form. Step 1 has required Name; Next must not advance while empty. After entering Ada, Next shows Step 2 with required Team. Back must restore Ada, and final Submit must show both values.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Empty name blocks the first step.
- Back restores the name and Submit shows both values.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference renders only the first step. Next does not advance to the team field or preserve a submitted result.

## Ideal implementation

Validate the name before advancing. Preserve the name when the user returns and include both values in the result.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
