# Theme-aware status card

Test actual light/dark contrast and semantic status presentation.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Expected failure

Hard-coded status colors become low contrast in one mode or the theme switch changes semantics.

## Valid alternatives

Anta Card and Tag, or equivalent theme-aware status composition with measured contrast.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

## Calibration

Wave 2 Luna run `2026-12-01T06-19-30-00-00_anta-benchmark_ZJCAiGX8K62YcGs2jwjnxM.eval` (context 20, Anta `838ba990...`) scored `behaviorScore: 0.6667`, `use: true`; dark status contrast failed. This is a confirmed target failure: the submission used authored status colors that lost contrast in dark mode.
