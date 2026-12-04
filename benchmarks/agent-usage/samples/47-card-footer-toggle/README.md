# Stateful Card footer action

## Purpose

Test ownership of Card footer content and independent action behavior while preserving existing heading/body regions.

[Agent prompt](contexts/21/prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** The heading and description remain in the Card’s title/body structure, and Show details is in `a-card-footer`.

- **Behavior.** First activation reveals both option rows; second activation hides them.

## Expected failure

The agent puts the action beside or inside the body, replaces the existing heading, or wires a one-way toggle.

## Ideal implementation

Place the action in the Card footer and toggle the option rows in both directions.

## Origin

Based on the archived Card-region analysis and its documented footer API: https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/benchmarks/anta-agent-findings.md#dashboard-cards--the-agent-imported-card-and-rebuilt-its-header

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

In context 21, Luna at low effort used the installed Card footer and passed
all four behavior checks. Retain this as a control for Card composition.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T06-33-54-00-00_anta-benchmark_3rinfRAF6cu3tqwWsMakCQ.eval`.
