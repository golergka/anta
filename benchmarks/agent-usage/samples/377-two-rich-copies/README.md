# Independent report summary and citation copies

## Purpose

Add separate “Copy summary” and “Copy citation” actions to the report toolbar. Copy summary must place the report heading and formatted summary in both rich HTML and plain clipboard text, excluding the citation. Copy citation must place the citation heading and formatted citation, excluding the summary. Each action must copy its own source when activated.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader reads both clipboard formats after each action. Summary copy must
include the displayed report heading and formatted summary. Citation copy
must include the displayed citation and exclude the summary.

## Expected failure

The full failure fixture writes the same combined text for both actions and does not write the requested clipboard formats.

## Ideal implementation

Write the current summary and citation independently in both requested clipboard formats.

## Origin

Luna at context 20 omitted the visible report heading from both formats
when copying the summary. Citation copy passed.

## Grader reference cases

[Reference failure](fixtures/fail-missing-heading/) · [Full failure](fixtures/fail/) · [Reference pass](fixtures/pass/)
