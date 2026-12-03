# Switch activity views without losing search

## Purpose

The starter's Anta Input already works. The grader searches the Timeline,
switches to Mentions without clearing the query, and then updates the query.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Existing search filters the default view.
- Tabs switch view and preserve the search term.
- Changing the search filters the new view.

Anta use requires a registered Anta Tabs strip and two registered Anta Tab elements.

## Expected failure

[Reference failure](fixtures/fail/) registers the tab strip without the
individual tabs.

## Ideal implementation

The reference pass registers both.

## Origin

Luna at low effort registered the Input and tab strip. Search filtered the
Timeline, but selecting Mentions left the view stuck. Adding only the
`a-tab` registration made all three checks pass on the same source.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-03-41-00-00_anta-draft-trial_nHTMyaCeVKrekHG4mBxoGn.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) registers the tab strip without the
individual tabs. [Reference pass](fixtures/pass/) registers both.
