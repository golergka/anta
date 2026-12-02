# Disabled delivery choice and Enter submission

## Purpose

In the existing delivery form, use a group of radio options named **delivery** with **Standard** (`standard`), disabled **Express** (`express`), and **Economy** (`economy`). Standard starts selected. Focus Standard and press ArrowDown; keyboard navigation must skip disabled Express and select Economy. Press Enter while the group is focused; the form must submit its current native FormData and show `Delivery: economy`.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Standard starts selected.
- ArrowDown skips disabled Express.
- Enter submits current RadioGroup FormData.

The grader source also defines any use, source, or diagnostic checks.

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
