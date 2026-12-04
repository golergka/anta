# Disabled delivery choice and Enter submission

## Purpose

Check that ArrowDown skips a disabled delivery option and Enter submits the new selection through native FormData.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Standard starts selected.
- ArrowDown skips disabled Express.
- Enter submits current RadioGroup FormData.

Anta use requires an Anta RadioGroup for the delivery options.

## Expected failure

The reference leaves Express enabled, so keyboard navigation can select a disabled choice.

## Ideal implementation

Mark Express disabled and submit the selected enabled delivery option with Enter.

## Origin

Luna focused Standard, skipped disabled Express with ArrowDown, and used
Enter to submit Economy through native FormData. This existing-project
control checks the receipt without moving focus between keyboard actions.

## Grader reference cases

[Reference failure](fixtures/fail/) · [Reference pass](fixtures/pass/)
