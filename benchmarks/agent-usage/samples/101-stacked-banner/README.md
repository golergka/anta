# Banner across stacking boundaries

## Purpose

Test visible stacking and real pointer hit testing across scrolling/fixed content.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Use Anta Banner for the import notice.
- **Behavior.** Check pointer delivery before and after scrolling, placement above the fixed action bar, and dismissal.

## Expected failure

The notice is clipped by a scroller or sits beneath the fixed action bar, so its action cannot be clicked.

## Ideal implementation

Banner in an app-level notification region or portal, with any layout that preserves hit testing.

## Origin

Wave 2 Luna run `2026-12-01T06-19-30-00-00_anta-benchmark_ZJCAiGX8K62YcGs2jwjnxM.eval` initially scored `behaviorScore: 0` because the grader required the exact string **Import opened**, while the submission used **Import details opened**. The corrected grader checks pointer delivery, position above the fixed bar, and dismissal. The run did not establish the target failure.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

The [native layout reference](fixtures/fail-native-alternative) passes behavior and fails Anta use.
The [dismissal failure fixture](fixtures/fail-undismissible) preserves pointer delivery.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
