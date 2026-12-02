# Show details from a virtualized activity list

## Purpose

Build a virtualized list that shows details for the selected activity.

[Agent task](contexts/9/prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Selection.** The first and last activities show their own timestamp and message beside the list.
- **Scroll.** The browser reaches the last activity through the list. The list keeps its scroll position after selection.
- **Virtualization.** At the start and end of the list, the browser can find no more than 100 mounted activity labels.

The reference failure mounts all 1,000 rows. Selection, details, and scroll still work.

## Expected failure

The reference renders every activity row instead of limiting the rendered list to the visible window.

## Ideal implementation

Render a window of activity rows and preserve the selected activity details.

## Origin

The exploration feed uses a scroll container and a height wrapper to keep virtual rows reachable. This control checks that a new interaction preserves those jobs. [Exploration feed](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/compat-x/src/main.tsx#L103-L136)

### Archived Luna calibration

These trials supplied a working virtualized list.

The first run timed out before grading. A fresh retry passed all six checks.
It kept 11 activities mounted at both the start and end of the list.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
