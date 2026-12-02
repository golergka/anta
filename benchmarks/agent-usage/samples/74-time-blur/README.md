# Keep incomplete time edits honest

## Purpose

Start from a reminder panel headed **Reminder time** with a time field initially `09:30`. Add behavior for a manual incomplete edit: after blur, show an accessible error **Enter a complete time** and do not show a new false time in the summary. When corrected to `10:45`, clear the error and show `10:45`. Native time input or an equivalent accessible time control is valid.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Use Anta Input or InputTime for the reminder time.

The grader records these behavior checks:

- Incomplete blur shows error without false time.
- Correction clears error and updates summary.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference substitutes 00:00 for an incomplete time and does not announce a validation error.

## Ideal implementation

Show an accessible error for incomplete time input and clear it after a valid correction.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

An incomplete manual time edit must show an accessible error without producing a false time; a later correction clears it.
[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[InputTime reference](fixtures/pass-input-time) covers the segmented control.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
