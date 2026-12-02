# Keep focus in the name editor

## Purpose

Opening the editor focuses Name. The user can tab to Refresh and activate it
without losing focus. Closing the editor returns focus to Edit.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Opening focuses Name.
- Tab moves to Refresh.
- Refresh updates status and keeps keyboard focus.
- Closing restores focus to Edit.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The full failure fixture does not pass these checks: Refresh updates status and keeps keyboard focus.

## Ideal implementation

The reference pass uses the public import.

## Origin

Luna at low effort imported reset and bundle styles through the private
`dist/` path. Vite reported that it could not resolve the reset stylesheet.
Changing only the two stylesheet imports made all four focus checks pass.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T06-47-32-00-00_anta-benchmark_9bdsn6jaJ492UzTsSwyKAQ.eval`.

## Grader reference cases

[Reference failure](fixtures/fail-css/) uses a private stylesheet import that
prevents the editor from rendering. [Reference pass](fixtures/pass/) uses the
public import. The [refocus fixture](fixtures/fail/) renders correctly but
moves focus back to Name after Refresh.
