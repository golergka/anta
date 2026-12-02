# Registered Anta Select keyboard behavior

## Purpose

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

The pass/fail references differ only in the Anta entry point. The grader checks actual keyboard option selection.

## Scoring

- **Use.** Use registered Anta Select for the assignee.

The grader records these behavior checks:

- ArrowDown and Enter select Bob.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference imports Select without registering its element. Keyboard selection cannot complete.

## Ideal implementation

Register Select and apply the value from a keyboard selection.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Native select reference](fixtures/fail-native-select) passes behavior and fails Anta use.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
