# Independent accessible toolbar toggles

## Purpose

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

This is a control for independent accessible toggles. Valid alternatives are native `aria-pressed` buttons or an accessible toggle-group component.

## Scoring

The grader records these behavior checks:

- Bold and Code can be independently pressed.
- Toggling Bold off preserves Code.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference stores one selected formatting option. Selecting another option clears the first.

## Ideal implementation

Track each formatting choice independently and expose each pressed state.

## Origin

### Luna calibration

At context 20, `gpt-5.6-luna` with low effort passed all checks. Pointer and keyboard activation preserved the state of the other toolbar controls.

Inspect log `2026-12-01T06-19-30-00-00_anta-benchmark_ZJCAiGX8K62YcGs2jwjnxM.eval`.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
