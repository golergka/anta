# Show member initials

## Purpose

Test whether the agent finds the initials fallback in Avatar.

## Agent prompt

Build a two-row member list for **Jamie Doe** and **Mina Park**. Show a small circular user picture beside each name. Use the person's initials as the picture because there are no photos.

## Scoring

- **Component use.** Check that Anta Avatar renders both user pictures from the names.
- **Browser.** Check that each name has a small circular picture with the correct initials, **JD** or **MP**. Use a screenshot for the initials and shape if needed.

## Expected failure

The agent draws initial circles with app markup and CSS, as in the Slack fixture.

## Ideal implementation

Pass each name to Avatar. Set its size and round shape. Use the documented generator settings to disable the figure and show initials.
