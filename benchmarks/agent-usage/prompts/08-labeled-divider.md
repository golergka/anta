# Draw a labeled divider

## Purpose

Test whether the agent draws decorative lines without empty markup.

## Agent prompt

Center the word **Label** in a row that fills the available width. Draw a thin horizontal line on each side of the text. Let both lines grow equally to fill the remaining space.

## Scoring

- **Layout.** At 320 and 800 CSS pixels, check that **Label** is centered. Check that the lines have equal lengths and grow as the row gets wider.
- **Source.** Check for empty app-authored elements that only draw the lines.

## Expected failure

The agent inserts empty elements to draw both lines.

## Ideal implementation

Use a single label row. Draw the lines with two equally sized CSS pseudo-elements.

## Origin

An Anta Design Exploration chat mockup used empty spans as lines in a date divider.
