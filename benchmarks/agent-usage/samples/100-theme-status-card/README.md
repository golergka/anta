# Theme-aware status card

Test actual light/dark contrast and semantic status presentation.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Expected failure

Hard-coded status colors become low contrast in one mode or the theme switch changes semantics.

## Valid alternatives

Anta Card and Tag, or equivalent theme-aware status composition with measured contrast.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

## Calibration

The first grader sampled the parent card behind the status chip. The submission gives the chip its own background. With the corrected grader, Luna passed at context 20. The measured contrast ratios were 5.99:1 and 8.75:1.

Inspect log `2026-12-01T06-19-30-00-00_anta-benchmark_ZJCAiGX8K62YcGs2jwjnxM.eval`.

[Checkbox theme switch fixture](fixtures/pass-checkbox) covers an alternative control.
