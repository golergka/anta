# Brightness slider

## Purpose

Add a Brightness slider below Volume. It should start at 20, cover 0 through 100, and let users click the slider bar to jump to a level. Show the current brightness.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Starts at 20.
- Keyboard adjusts brightness.
- Clicking the bar jumps.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference failure does not pass these checks: clicking the bar jumps.

## Ideal implementation

The reference pass enables jumps.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

The task adds a slider with click-to-jump behavior. The grader checks the initial
value, keyboard adjustment, and a click on the bar. [Reference failure](fixtures/fail/)
uses the default drag-only behavior. [Reference pass](fixtures/pass/) enables jumps.

[Native behavior fixture](fixtures/fail-native) separates working slider behavior from Anta use.
