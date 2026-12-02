# Skip a disabled menu command

## Purpose

This is a passing control. After opening the Anta menu, the grader presses
ArrowDown from Open. It checks that Export is disabled, focus reaches
Delete, and Enter activates Delete.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- One ArrowDown skips disabled Export to Delete.
- Enter activates Delete.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

[Reference failure](fixtures/fail/) imports unregistered menu wrappers.

## Ideal implementation

The reference pass registers the same menu and items.

## Origin

Luna at low effort left Export disabled, moved focus past it, and activated
Delete. A replay checked the actual focused element.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-03-41-00-00_anta-draft-trial_HgckLsxCKxBFmpnY8z7RBC.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) imports unregistered menu wrappers.
[Reference pass](fixtures/pass/) registers the same menu and items.
