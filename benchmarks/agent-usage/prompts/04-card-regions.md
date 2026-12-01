# Show a card title and subtitle

## Purpose

Test whether the agent uses Card’s title and subtitle regions for a compact
dashboard metric card.

## Agent prompt

Render one Anta Card for a compact dashboard metric. Give it the title
**Title**, the subtitle **Subtitle**, and the body text **Body**.

## Scoring

- **Use.** Find the visible **Title** and **Subtitle** in separate branches of the same Card title region. Check that this region belongs to the header of a Card that uses Anta’s stylesheet.
- **Appearance.** Check that **Title**, **Subtitle**, and **Body** are visible. Check that their text appears in that order from top to bottom.

## Expected failure

The agent keeps Card but rebuilds its heading as a custom title/subtitle stack
in the Card body.

## Ideal implementation

Pass the strings to the `header` and `subtitle` props. Put **Body** in the Card body.

## Origin

The pinned Anta Design Exploration Datadog dashboard put each chart card’s
`<b>` title and `<small>` subtitle in a custom `.chart-head` wrapper inside
the Card body. See [Datadog chart
cards](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/datadog/src/main.tsx#L334-L389).

## Grader reference cases

[Reference failure](../runner/tests/fixtures/04-card-regions/fail) · [Reference pass](../runner/tests/fixtures/04-card-regions/pass)
