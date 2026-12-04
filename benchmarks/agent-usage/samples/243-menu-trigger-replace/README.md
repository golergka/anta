# Keep a menu working after its trigger is replaced

## Purpose

The task requires replacing the mounted trigger and keeping the same menu.
The grader checks Rename and Archive, then verifies that the original
trigger detached and the original menu stayed mounted.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Rename reveals the replacement trigger and status.
- The replacement trigger opens the menu and Archive works.

Anta use requires a registered Anta Menu. Source credit requires replacing the trigger while keeping that menu mounted.

## Expected failure

[Reference failure](fixtures/fail-reused-trigger/) changes the label on
the existing trigger.

## Ideal implementation

The reference pass replaces that trigger and preserves the menu.

## Origin

Luna at low effort rendered two conditional Buttons without distinct keys.
React reused the original trigger. Both commands still worked, and the
node identity check distinguished the implementation from a replacement.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-14-47-00-00_anta-draft-trial_Wz7eDqz5r9ByGN2NzCjTBZ.eval`.

## Grader reference cases

[Reference failure](fixtures/fail-reused-trigger/) changes the label on
the existing trigger. [Reference pass](fixtures/pass/) replaces that
trigger and preserves the menu. The [unregistered fixture](fixtures/fail/)
also covers a menu that never opens.
