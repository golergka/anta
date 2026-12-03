# Timeline and activity input

## Purpose

Check that the wheel changes the timeline offset in both directions and drag selection still works.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Wheel changes the offset.
- Wheel up reverses the offset.
- Drag selection still works.

Anta use requires a registered Anta Capture for the timeline canvas.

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
