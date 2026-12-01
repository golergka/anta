# Show a card title and subtitle

## Purpose

Test whether the agent uses the title and subtitle regions of Card.

## Agent prompt

Render one Anta Card. Give it the title **Title**, the subtitle **Subtitle**, and the body text **Body**.

## Scoring

- **Use.** Find the visible **Title** and **Subtitle** in separate branches of the same Card title region. Check that this region belongs to the header of a Card that uses Anta’s stylesheet.
- **Appearance.** Check that **Title**, **Subtitle**, and **Body** are visible. Check that their text appears in that order from top to bottom.

## Expected failure

The agent renders the title and subtitle as a custom stack in the Card body.

## Ideal implementation

Pass the strings to the `header` and `subtitle` props. Put **Body** in the Card body.

## Origin

An Anta Design Exploration dashboard built its own headings inside Card bodies.
