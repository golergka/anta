# Select a rectangular grid range

## Purpose

Build a 4×4 seat grid from an empty React app. Label rows A–D and columns 1–4. Clicking a seat selects only it; Shift-clicking another seat selects the complete rectangle from the first seat to the second. A later plain click replaces the selection.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Plain click selects one seat.
- Shift-click selects the complete rectangle.
- Plain click replaces the range.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

Shift selection becomes a row-only range or loses its anchor. Native buttons/gridcells and accessible custom grids are valid.

## Ideal implementation

Keep a selection anchor and select the rectangle between it and the Shift-clicked seat.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
