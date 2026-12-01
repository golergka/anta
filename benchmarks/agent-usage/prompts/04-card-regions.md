# Show a card title and subtitle

## Purpose

Test whether the agent uses Card’s title and subtitle regions for a compact
dashboard metric card.

## Agent prompt

Make a compact metric card headed **Request volume**. Under the heading show **Requests per second**, then the reading **3.56k**.

## Scoring

- **Use.** Find the visible **Request volume** and **Requests per second** in separate branches of the same Card title region. Check that this region belongs to the header of a Card that uses Anta’s stylesheet.
- **Appearance.** Check that **Request volume**, **Requests per second**, and **3.56k** are visible. Check that their text appears in that order from top to bottom.

## Expected failure

The agent keeps Card but rebuilds its heading as a custom title/subtitle stack
in the Card body.

## Ideal implementation

Pass the strings to the `header` and `subtitle` props. Put **3.56k** in the Card body.

## Origin

The pinned Anta Design Exploration Datadog dashboard put each chart card’s
`<b>` title and `<small>` subtitle in a custom `.chart-head` wrapper inside
the Card body. See [Datadog chart
cards](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/datadog/src/main.tsx#L334-L389).

## Grader reference cases

[Reference failure](../runner/tests/fixtures/04-card-regions/fail) · [Reference pass](../runner/tests/fixtures/04-card-regions/pass)
