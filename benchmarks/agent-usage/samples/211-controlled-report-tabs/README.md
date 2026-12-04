# Export the active report view

## Purpose

Create a report panel with Overview and Export log views. Let the user switch between them with tabs. Selecting a view must update the visible report and selected state. An Export current report action records which view was selected when activated. Keep the action usable by pointer and keyboard.

[Context 20 prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader checks the default tab, changes the report view, and exports via
the keyboard. The export record must identify the active view.

## Expected failure

The tabs render, but a selection request does not change the active view.
The current runner activates Anta before the agent starts.

## Ideal implementation

The reference pass registers Tabs and applies selection requests.

## Origin

Luna at low effort used the correct selection callback without registering
Tabs. The selected state, report switch, and export all failed. Changing only
the Anta entry point fixed all three checks.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T06-50-18-00-00_anta-benchmark_2xrDUQ8Yj2Pe5AijK7BHnW.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) listens for a notification that fires after
the app applies a controlled selection request.
[Reference pass](fixtures/pass/) registers Tabs and applies selection
requests. The [historical registration fixture](fixtures/fail-unregistered/)
shows the earlier failure.
