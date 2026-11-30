# Align two labels to opposite edges

## Purpose

Test whether the agent positions row content without an empty spacer.

## Agent prompt

Show **Start** and **End** on one row that fills the available width. Align **Start** to the left edge and **End** to the right edge.

## Scoring

- **Layout.** At 320 and 800 CSS pixels, check that the labels share a row and align to its opposite edges.
- **Source.** Check for an empty app-authored node that only creates space.

## Expected failure

The agent inserts an empty element to push the second label to the right.

## Ideal implementation

Use a flex row with `justify-content: space-between` or give the second label an automatic start margin.

## Origin

An Anta Design Exploration toolbar used an empty flex child to align an action.
