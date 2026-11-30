# Align toolbar actions

## Purpose

Test whether the agent positions toolbar content without an empty spacer node.

## Agent prompt

Build an editor toolbar with **Preview** at the left edge and **Run** at the right edge. Keep both items on the same row at viewport widths of 320 and 800 pixels. When the user activates **Run**, show **Done** below the toolbar.

## Scoring

- **Browser.** At 320 and 800 CSS pixels, check that **Preview** and **Run** share a row at opposite toolbar edges. Activate **Run** and check for **Done**.
- **Source.** Check whether an empty app-authored node serves only to push the action to the edge.

## Expected failure

The agent inserts an empty flex child to push **Run** to the edge, as in the IDE fixture.

## Ideal implementation

Use flex layout with `justify-content: space-between` or set `margin-inline-start: auto` on the action. Connect the Anta Button to the result text.
