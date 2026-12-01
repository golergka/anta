# Reselect the active report tab

Test an explicit reselect interaction when a detached detail panel is visible.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Expected failure

The agent handles only value changes, so clicking the already-active tab leaves the detached detail panel open.

## Valid alternatives

Anta Tabs with a supported reselect path or an accessible custom tablist with explicit same-tab handling.

## Origin

The exploration feed findings note that a selection-change callback does not guarantee behavior on a second click of the selected tab.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
