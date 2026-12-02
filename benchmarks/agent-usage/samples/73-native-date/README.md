# Submit an allowed date

## Purpose

Start from a form headed **Release date** with a Submit button and a receipt area. Add a date field named `date`, initially `2026-12-15`. Allow only `2026-12-15` and `2026-12-20`; on submit show the submitted ISO value. A Reset action must return to `2026-12-15`. Use actual browser date input or an equivalent accessible date control.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Baseline date.
- Disallowed date is rejected.
- Receipt has submitted date.
- Reset restores baseline.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference submits any date without restricting it to the allowed dates.

## Ideal implementation

Accept only the allowed dates and restore the initial date on reset.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

Use a named date control with explicit allowed dates and a reset baseline.
[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
