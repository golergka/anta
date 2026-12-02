# Timeline and activity input

## Purpose

Make the timeline canvas respond to the mouse wheel. Scrolling down over it should increase the timeline offset, and scrolling up should decrease it. Keep drag selection working.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Wheel changes the offset.
- Wheel up reverses the offset.
- Drag selection still works.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference failure does not pass these checks: wheel up reverses the offset.

## Ideal implementation

The reference pass enables both directions.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

The activity feed captures downward wheel input, and the timeline captures
pointer selection. The task adds bidirectional wheel input to the timeline.
[Reference failure](fixtures/fail/) enables only downward capture.
[Reference pass](fixtures/pass/) enables both directions.
