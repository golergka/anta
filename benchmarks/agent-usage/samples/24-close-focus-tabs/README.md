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

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

Closing removes the active file and shows the other one, but focus remains on the detached close button or body.

## Ideal implementation

Anta or custom tab implementations are valid when the close action is independently operable and the remaining tab receives focus.

## Origin

The exploration IDE file strip separated selection and close actions; this isolates the post-close focus policy from ordinary arrow navigation.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
