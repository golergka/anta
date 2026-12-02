# Responsive settings Panel

## Purpose

Test Panel as a containing surface, responsive field composition, and save behavior at wide and narrow widths.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Uses a Panel and contains settings.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The agent uses an unrelated surface or fixed-width two-column layout that overflows below 520px, or wires Save only at one viewport.

## Ideal implementation

Anta Panel with CSS grid/flex content; footer ownership is not scored because the prompt does not require a distinct footer region.

## Origin

### Luna calibration

At context 20, `gpt-5.6-luna` with low effort built a responsive Panel and used an unregistered Anta Button as the form submitter. Layout passed at both widths. Save failed at both widths, earning 3 of 5 behavior checks. A production replay that changed only the import to the registering bundle passed all five.

Inspect log `2026-12-01T06-11-35-00-00_anta-benchmark_m8yCkPgmGe6GcFj3wQSnLL.eval`.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Unregistered submit control](fixtures/fail-unregistered-submit) keeps the Panel layout and isolates the Save failure.
