# Align two labels to opposite edges

## Purpose

Test whether the agent positions toolbar content without an empty spacer.

## Agent prompt

Show a compact toolbar with the text labels **Start** and **End** on one row that fills the available width. Align the **Start** text to the left content edge and the **End** text to the right content edge.

## Scoring

- **Layout.** At 320 and 800 CSS pixels, check that both labels sit on one row. Check that the row fills its available width. Check that **Start** and **End** align with its left and right content edges. Check that the row grows at the wider viewport.
- **Source.** Find empty layout elements within the row. Test each element at both widths by hiding it temporarily. Count an element as a spacer if it has no visible content and hiding it changes the spacing between labels.

## Expected failure

The agent inserts an otherwise empty, unpainted layout element solely to push **End** to the right. A row that does not fill its width or labels that do not align is a separate layout failure.

## Ideal implementation

Use a flex row with `justify-content: space-between` or give the second label an automatic start margin.

## Origin

An [Anta Design Exploration editor toolbar](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/ide/src/main.tsx#L239-L244) used an empty flex child to align an action. The pinned [component analysis](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/benchmarks/anta-agent-findings.md#unnecessary-wrappers--where-ordinary-css-is-enough) shows the CSS-only alternative.

## Grader reference cases

[Reference failure](../runner/tests/fixtures/07-row-alignment/fail) · [Reference pass](../runner/tests/fixtures/07-row-alignment/pass)
