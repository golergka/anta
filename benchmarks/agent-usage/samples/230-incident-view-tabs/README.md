# Switch an incident list between Open and Resolved

## Purpose

The starter has an incident list with a working search field. The task
replaces the view toggle with Anta Tabs and keeps the active search term.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Open view starts selected.
- Search filters current view.
- Pointer selection commits and preserves search.
- Keyboard selection commits.
- Resolved search updates rows and count.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

[Reference failure](fixtures/fail-native/) preserves search and view behavior
but builds native controls.

## Ideal implementation

The reference pass uses Anta Tabs.

## Origin

Luna at low effort built its own tab strip. Search, pointer selection, keyboard
selection, and counts worked. The submission missed the explicit Anta Tabs
requirement.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-03-41-00-00_anta-draft-trial_nHTMyaCeVKrekHG4mBxoGn.eval`.

## Grader reference cases

[Reference failure](fixtures/fail-native/) preserves search and view behavior
but builds native controls. [Reference pass](fixtures/pass/) uses Anta Tabs.
The [callback fixture](fixtures/fail/) uses a notification that fires after a
controlled selection applies.
