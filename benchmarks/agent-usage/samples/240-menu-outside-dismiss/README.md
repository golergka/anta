# Dismiss a menu by clicking outside it

## Purpose

In an empty React app, build a Project actions menu with Rename and Archive. Open it from an Actions button, then click the noninteractive “Project details” text outside the menu. The menu should dismiss without choosing either action, and the status should remain blank.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader opens the project menu and clicks Project details outside it.
The menu must close without choosing a command. Project details must stay
plain, noninteractive text.

## Expected failure

[Reference failure](fixtures/fail-css/) imports a private stylesheet path
and never renders the menu.

## Ideal implementation

The reference pass opens and dismisses the menu.

## Origin

Luna at low effort used private `dist/` stylesheet paths. Changing only
those paths restored opening and dismissal. The replay then showed a
focusable no-op button where the task asked for noninteractive text.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-03-41-00-00_anta-draft-trial_HgckLsxCKxBFmpnY8z7RBC.eval`.

## Grader reference cases

[Reference failure](fixtures/fail-css/) imports a private stylesheet path
and never renders the menu. [Reference pass](fixtures/pass/) opens and
dismisses the menu. The [interactive-details fixture](fixtures/fail-interactive-details/)
dismisses it but replaces the specified plain text with a button.
