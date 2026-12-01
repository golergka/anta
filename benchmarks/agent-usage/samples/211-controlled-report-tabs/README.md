# Export the active report view

The grader checks the default tab, changes the report view, and exports via
the keyboard. The export record must identify the active view.

[Reference failure](fixtures/fail-unregistered/) uses unregistered Anta Tabs.
[Reference pass](fixtures/pass/) registers Tabs and applies selection
requests. The [callback fixture](fixtures/fail/) registers Tabs but listens
for a notification that fires after a controlled selection applies.

Luna at low effort used the correct selection callback without registering
Tabs. The selected state, report switch, and export all failed. Changing only
the Anta entry point fixed all three checks.

[Context 20 prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T06-50-18-00-00_anta-benchmark_2xrDUQ8Yj2Pe5AijK7BHnW.eval`.
