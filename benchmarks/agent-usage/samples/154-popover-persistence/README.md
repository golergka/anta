# Dismiss a popover without losing toggle state

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

Expected failure: dismissal resets state or outside click leaves the popover open. Native/custom popovers are valid.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Native switch reference](fixtures/fail-native-switches) passes behavior and fails Anta use. It uses accessible switches and
dismisses on an outside click. The grader checks each dismissal even if the
toggles fail. In that case, it records why it could not verify persistence.

## Baseline replay

The published grader required a checkbox named Email and a button named
Outside. Neither was required by the task. Its 0 score does not describe
this submission. The saved app earned two of four checks with the corrected
grader. Escape and an outside click closed the dialog. The Anta switches
were unregistered and did not turn on, which blocked the persistence check.

## Scoring

- **Use.** Both settings use Anta Switch controls.

[Native popover reference](fixtures/pass-native-popover) uses Anta switches.
