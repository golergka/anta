# Responsive settings Panel

## Purpose

Test Panel as a containing surface, responsive field composition, and save behavior at wide and narrow widths.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Use Anta Panel for the settings.
- **Behavior.** Check that both fields fit inside the panel and Save reveals its confirmation at both viewport widths.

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

[Anta field reference](fixtures/pass-anta-fields) uses Inputs inside the Panel.

The [plain panel fixture](fixtures/fail-native-use/) passes the behavior checks
without Anta usage. The checks verify both fields are inside the panel and fit
at each viewport; Save must reveal the confirmation after activation.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
