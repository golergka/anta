# Adaptive activity toolbar

## Purpose

Test responsive grouping and action behavior without authored layout-only nodes.

[Agent prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Use Anta Button for each toolbar action.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.

- **Behavior.** Filter, Refresh, and Export are usable; each action produces its requested status.
- **Layout.** Wide view has distinct left and right groups. Narrow view wraps without horizontal overflow.
- **Source.** Do not add empty rendered elements solely to create spacing.

## Expected failure

The agent inserts an empty flex spacer or fixed-width toolbar that overflows at narrow widths.

## Origin

Archived IDE toolbar alignment finding: https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/benchmarks/anta-agent-findings.md#unnecessary-wrappers--where-ordinary-css-is-enough

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
