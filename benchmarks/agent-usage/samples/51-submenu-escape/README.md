# Dismiss only the active submenu

This sample applies the exploration's keyboard-preservation problem to a nested menu. The reference failure closes both levels on the first Escape. The pass fixture uses two dismissal steps and restores focus at each step. [Exploration findings](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/benchmarks/anta-agent-findings.md#closable-editor-tabs--where-a-custom-action-changes-the-problem)

The grader opens the menus from the keyboard and tests both folder choices. Anta Menu and custom accessible menus can both earn full credit.

[Task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

[Reference failure](fixtures/fail/) · [Reference pass](fixtures/pass/)
