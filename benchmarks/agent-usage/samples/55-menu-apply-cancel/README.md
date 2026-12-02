# Apply a menu filter with Cancel

## Purpose

The starter uses menu items for filter presets and a custom Cancel button. The task adds a keyword field and Apply. The grader checks the saved value, menu dismissal, and the existing controls.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Opens the menu with existing presets.
- Apply updates the summary.
- Apply dismisses the menu.
- Existing preset still applies and closes.
- All preset still applies and closes.
- Cancel closes without changing the filter.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference failure does not pass these checks: Apply updates the summary.

## Ideal implementation

The reference pass applies the value and closes the menu.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail/) closes the menu before the Apply callback updates the summary. [Reference pass](fixtures/pass/) applies the value and closes the menu.
