# Deterministic loading and retry

## Purpose

Test accessible progress state, one deterministic failure, and a repeatable retry.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Loading is accessible.
- First request fails deterministically.
- Retry succeeds and re-enables load.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The agent uses a decorative spinner, a real network request, or never re-enables the action after failure.

## Ideal implementation

Loader, Button loading, or an equivalent accessible status implementation using deterministic local state.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
