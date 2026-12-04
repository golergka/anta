# Keep a label action separate from a disclosure

## Purpose

Test whether a label action stays independent of its disclosure.

[Task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Use Anta Expander for the shipping details.

The grader checks both disclosure states and the label confirmation. Native
and custom accessible disclosures can earn behavior credit. Anta use credit
requires an Anta Expander.

## Expected failure

The reference failure does not pass these checks: Keyboard preparation shows the label and keeps details expanded; Pointer preparation shows the label and keeps details collapsed.

## Ideal implementation

Use Anta Expander and keep the label action independent of disclosure state.

## Origin

The exploration distinguished an item's main interaction from a separate action beside it. Here, a label action shares a heading with a disclosure. The reference failure lets both actions reach the heading's toggle handler. [Exploration findings](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/benchmarks/anta-agent-findings.md#patterns-of-error)

## Grader reference cases

[Reference failure](fixtures/fail/) · [Reference pass](fixtures/pass/)

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
