# Restore focus to the ticket that opened a dialog

## Purpose

Test whether focus returns to the ticket action that opened the dialog.

[Task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader checks the initial owner and focus, Escape, saving, and focus restoration. It accepts an Anta Dialog, a native dialog, or a custom accessible dialog. The reference failure restores focus to the first action regardless of which action opened the dialog.

## Expected failure

The reference failure does not pass these checks: Save restores focus to the Billing action.

## Ideal implementation

Restore focus to the action for the ticket that opened the dialog. Anta, native, and accessible custom dialogs are valid.

## Origin

This sample applies the exploration's focus-preservation problem to an action on each row. Each action opens the same dialog for a different ticket. [Exploration findings](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/benchmarks/anta-agent-findings.md#closable-editor-tabs--where-a-custom-action-changes-the-problem)

## Grader reference cases

[Reference failure](fixtures/fail/) · [Reference pass](fixtures/pass/)
