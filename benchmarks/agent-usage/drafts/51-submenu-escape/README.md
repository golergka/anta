# Dismiss only the active submenu

This sample applies the exploration's keyboard-preservation problem to a nested menu. The reference failure closes both levels on the first Escape. The pass fixture uses two dismissal steps and restores focus at each step. [Exploration findings](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/benchmarks/anta-agent-findings.md#closable-editor-tabs--where-a-custom-action-changes-the-problem)

The grader opens the menus from the keyboard and tests both folder choices. Anta Menu and custom accessible menus can both earn full credit.

[Task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

[Reference failure](fixtures/fail/) · [Reference pass](fixtures/pass/)

## Baseline replay

The imported baseline row used Anta commit `c1addb2e44f9a5f44c8f62d6d4bd35cf8fdff10e` from log `2026-12-01T08-04-27-00-00_anta-benchmark_asbJ7HTfYgVrZ86mPrYP3n.eval`. Its saved source replayed all five checks after the action selector was relaxed to accept the visible trigger's chevron name. The original zero was therefore a locator false negative. The authored failure fixture still scores `0.6`: both folder choices work, while the first Escape incorrectly closes both levels.
