# Draw a labeled divider

## Purpose

Test whether the agent draws decorative lines without empty markup.

## Agent prompt

Center the word **Label** in a row that fills the available width. Draw a thin horizontal line on each side of the text. Let both lines grow equally to fill the remaining space.

## Scoring

- **Layout.** At 320 and 800 CSS pixels, check that **Label** is centered in its row. Check that two thin, level strokes fill the row on either side of **Label**. Allow small gaps and pixel differences. Check that both strokes grow at the wider size.
- **Source.** Hide empty HTML elements near the strokes without changing layout. Check that the strokes remain. Allow CSS on the row or label, inline SVG, and semantic separators.

## Expected failure

The agent inserts empty elements to draw both lines.

## Ideal implementation

Use a single label row. Draw the lines with two equally sized CSS pseudo-elements.

## Origin

The [ChatGPT date divider](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/chatgpt/src/main.tsx#L294-L299) used two empty spans to draw lines around “TODAY”.

## Grader reference cases

[Reference failure](../runner/tests/fixtures/08-labeled-divider/fail) · [Reference pass](../runner/tests/fixtures/08-labeled-divider/pass)
