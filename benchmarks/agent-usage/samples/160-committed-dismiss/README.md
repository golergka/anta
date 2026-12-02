# Two-step Banner dismissal

## Purpose

Test a dismissal request that remains pending until an unrelated preference commit.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Use Anta Banner for the draft notice.

The grader records these behavior checks:

- Dismiss is only a request.
- Unrelated change keeps notice.
- Save closes the requested notice.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference removes the notice immediately on dismissal instead of waiting for the preference commit.

## Ideal implementation

Keep the notice visible after a dismissal request until the preference commit applies it.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
