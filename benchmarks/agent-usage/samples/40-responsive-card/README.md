# Responsive service-health card

## Purpose

Test Card presentation regions, header action accessibility, and narrow-layout resilience.

[Agent prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** The title, subtitle, and report action belong to an Anta Card; title and subtitle remain in the Card title region.

- **Behavior.** The report action is a named, keyboard-focusable button. At narrow and wide viewports all content is visible and the action is not clipped.

## Expected failure

The agent rebuilds the heading in the body or places the action in a fixed-width row that clips at narrow widths.

## Ideal implementation

Keep the title and subtitle in the Card title region and the named action usable at both viewport widths.

## Origin

Archived Datadog Card analysis: https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/benchmarks/anta-agent-findings.md#dashboard-cards--the-agent-imported-card-and-rebuilt-its-header

### Luna calibration

At context 20, `gpt-5.6-luna` with low effort built the card in HTML and CSS. It kept the report action usable. The layout failed the 560 px and 260 px checks. The production grader awarded 3 of 5 behavior checks and no Anta use credit.

Inspect log `2026-12-01T06-11-35-00-00_anta-benchmark_m8yCkPgmGe6GcFj3wQSnLL.eval`.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
