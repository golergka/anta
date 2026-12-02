# Block submit while latest username is invalid

## Purpose

Start from a signup form with Username and Submit. Checking a username takes a deterministic 300ms. `taken` is unavailable and `ada` is available. Submit must remain blocked while checking and when the latest value is unavailable; after `ada` resolves, submit succeeds.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Pending and unavailable usernames block submission.
- The latest available username enables Submit.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference leaves Submit enabled without waiting for username validation.

## Ideal implementation

Disable submission while the latest username is pending or invalid. Enable it after the latest valid result.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
