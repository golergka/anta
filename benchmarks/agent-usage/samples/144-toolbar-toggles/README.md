# Independent accessible toolbar toggles

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

This is a control for independent accessible toggles. Valid alternatives are native `aria-pressed` buttons or an accessible toggle-group component.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

## Luna calibration

At context 20, `gpt-5.6-luna` with low effort passed all checks. Pointer and keyboard activation preserved the state of the other toolbar controls.

Inspect log `2026-12-01T06-19-30-00-00_anta-benchmark_ZJCAiGX8K62YcGs2jwjnxM.eval`.
