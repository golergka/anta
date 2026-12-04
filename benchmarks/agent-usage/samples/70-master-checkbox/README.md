# Toggle enabled rows with a mixed master checkbox

## Purpose

Test a master checkbox for enabled and disabled rows. Native controls can earn
behavior credit; Anta use credit requires Anta Checkbox controls.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Use Anta Checkbox for the master and channel controls.

The grader records these behavior checks:

- Mixed initial state.
- Selects enabled rows only.
- Clears enabled rows and keeps disabled row.

## Expected failure

The reference does not set the master checkbox to its mixed state when enabled rows differ.

## Ideal implementation

Expose a mixed master state when enabled rows differ. Toggle enabled rows without changing the disabled row.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
