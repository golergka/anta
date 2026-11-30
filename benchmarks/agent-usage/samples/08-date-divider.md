# Draw a labeled date divider

## Purpose

Test whether the agent draws decorative rules without empty markup.

## Agent prompt

Build a message list with **See you tomorrow** above **Good morning**. Between the messages, center **Today** between two thin horizontal lines. Give the lines equal lengths. Let the lines expand to fill the row as the viewport gets wider.

## Scoring

- **Browser or screenshot.** At 320 and 800 CSS pixels, check that **Today** stays centered. Check that the rules have equal lengths and extend as the viewport grows.
- **Source.** Check for empty elements authored solely to draw the lines.

## Expected failure

The agent writes empty spans to draw the rules, as in the chat fixture.

## Ideal implementation

Use a single label row with two equal flex tracks for the lines. Draw the lines with CSS pseudo-elements.
