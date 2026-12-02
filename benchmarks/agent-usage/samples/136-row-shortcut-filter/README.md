# Row-scoped history shortcut

## Purpose

Test a contextual keyboard shortcut that excludes text-entry targets, alongside focus/hover explanation for an icon action.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Row shortcut opens history.
- Typing H does not open history.
- History action reveals help.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference has no keyboard shortcut or interactive history action. The explanation is static.

## Ideal implementation

Handle the row shortcut outside text-entry fields. Expose the action explanation on focus or hover.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
