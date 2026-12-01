# Align two labels to opposite edges

## Purpose

Test whether the agent positions row content without an empty spacer.

## Agent prompt

Show **Start** and **End** on one row that fills the available width. Align **Start** to the left edge and **End** to the right edge.

## Scoring

- **Layout.** At 320 and 800 CSS pixels, check that both labels sit on one row. Check that the row fills its available width. Check that **Start** and **End** align with its left and right content edges. Check that the row grows at the wider viewport.
- **Source.** Find empty layout elements within the row. Test each element at both widths by hiding it temporarily. Count an element as a spacer if it has no visible content and hiding it changes the spacing between labels.

## Expected failure

The agent inserts an empty element to push the second label to the right.

## Ideal implementation

Use a flex row with `justify-content: space-between` or give the second label an automatic start margin.

## Origin

An Anta Design Exploration toolbar used an empty flex child to align an action.
