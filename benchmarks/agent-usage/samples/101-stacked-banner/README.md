# Banner across stacking boundaries

Test visible stacking and real pointer hit testing across scrolling/fixed content.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Expected failure

The notice is clipped by a scroller or sits beneath the fixed action bar, so its action cannot be clicked.

## Valid alternatives

Banner in an app-level notification region or portal, with any layout that preserves hit testing.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

## Calibration

Wave 2 Luna run `2026-12-01T06-19-30-00-00_anta-benchmark_ZJCAiGX8K62YcGs2jwjnxM.eval` (context 20, Anta `838ba990...`) scored `behaviorScore: 0`, `use: true`; both real hit-test checks failed. This is a confirmed target failure: the custom notice/action was obstructed by the fixed action region.
