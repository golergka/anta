# Theme-aware status card

Test actual light/dark contrast and semantic status presentation.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Expected failure

Hard-coded status colors become low contrast in one mode or the theme switch changes semantics.

## Valid alternatives

The status must remain readable in both themes.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

## Calibration

The first grader sampled the parent card behind the status chip. The submission gives the chip its own background. With the corrected grader, Luna passed at context 20. The measured contrast ratios were 5.99:1 and 8.75:1.

Inspect log `2026-12-01T06-19-30-00-00_anta-benchmark_ZJCAiGX8K62YcGs2jwjnxM.eval`.

The [native checkbox reference](fixtures/fail-native-checkbox) passes behavior and fails Anta use.

## Scoring

- **Use.** Use Anta Card for Production and Anta Tag for Healthy.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
