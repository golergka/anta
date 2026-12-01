# Align a file group and an editor action

## Purpose

Test whether the agent positions a trailing action after a variable file list without an empty spacer.

## Agent prompt

Build a file strip for an editor. Group the open filenames on the left and put a **Split editor** button at the far right. The open files can vary. Start with **main.sql** and **schema.yml**.

## Scoring

- **Layout.** At 320 and 800 CSS pixels, check that both files and the action share one row. Check the group on the left and the action on the right, allowing control padding. Check that the strip fills its available width and expands at the wider viewport.
- **Source.** Hide each empty, unpainted element between the file list and the action. Count an element as a spacer only when hiding it changes the gap.

## Expected failure

The agent inserts an empty flex child to push the action to the right. The file strip can still earn full layout credit.

## Ideal implementation

Put an automatic start margin on the action, or place the file group and action at opposite ends with flex or grid.

## Origin

An [Anta Design Exploration file strip](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/ide/src/main.tsx#L239-L244) used an empty flex child to align an action. The pinned [component analysis](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/benchmarks/anta-agent-findings.md#unnecessary-wrappers--where-ordinary-css-is-enough) shows the CSS-only alternative.

## Grader reference cases

[Reference failure](../runner/tests/fixtures/07-row-alignment/fail) · [Reference pass](../runner/tests/fixtures/07-row-alignment/pass)
