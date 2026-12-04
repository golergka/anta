# Focus the remaining tab after close

## Purpose

Test active-tab removal and explicit focus restoration, distinct from arrow-key coverage in sample 06.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Use Anta Tabs for the open files.

The grader records these behavior checks:

- Both files and initial content are visible.
- Closing the active file shows the remaining file.
- Focus moves to the remaining file tab after keyboard close.

## Expected failure

Closing removes the active file and shows the other one, but focus remains on the detached close button or body.

## Ideal implementation

Use Anta Tabs with an independently operable close action. Return focus to the
remaining tab. A custom implementation can earn behavior credit but does not
earn Anta use credit.

## Origin

The exploration IDE file strip separated selection and close actions; this isolates the post-close focus policy from ordinary arrow navigation.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
