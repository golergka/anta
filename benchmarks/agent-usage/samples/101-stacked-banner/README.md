# Banner across stacking boundaries

## Purpose

Test visible stacking and real pointer hit testing across scrolling/fixed content.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader checks the action at scroll offsets 0 and 900 pixels. At each
offset, it checks that the action receives pointer input and opens the import
details. It also reports whether the notice is attached and painted.

## Expected failure

The notice is clipped by a scroller or sits beneath the fixed action bar, so its action cannot be clicked.

## Ideal implementation

Banner in an app-level notification region or portal, with any layout that preserves hit testing.

## Origin

### Calibration

Wave 2 Luna run `2026-12-01T06-19-30-00-00_anta-benchmark_ZJCAiGX8K62YcGs2jwjnxM.eval` initially scored `behaviorScore: 0` because the grader required the exact string **Import opened**, while the submission used **Import details opened**. The corrected grader accepts the equivalent named outcome and checks the action element itself at its hit point; the fixed-region CSS places the notice above the action bar. This is rejected as a target failure.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
