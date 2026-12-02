# Keep tab actions independent

## Purpose

Test composed tabs with a pin toggle that must not select the tab.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Use Anta Tabs for the project views.

The grader records these behavior checks:

- Open is selected initially and both pin states are visible.
- Selecting Shared changes view.
- Pinning inactive Open leaves Shared selected.
- Unpinning inactive Open leaves Shared selected.
- Pinning Shared leaves Shared selected.
- Pin controls are not nested inside tab activation controls.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The agent nests the pin button in the tab activation target, so pinning also changes selection or creates inaccessible nested interactive markup.

## Ideal implementation

Anta Tabs with a separately operable action region or an accessible custom tab/action composition.

## Origin

The exploration findings distinguish tab selection from adjacent custom actions such as Slack's plus action.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
