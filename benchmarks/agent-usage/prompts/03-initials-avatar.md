# Show initials in a circle

## Purpose

Test whether the agent finds the initials fallback in Avatar.

## Agent prompt

Show one small circular user picture for **Jamie Doe**. Use the person’s initials inside the circle.

## Scoring

- **Use.** Check that Avatar renders the picture from the person’s name.
- **Appearance.** Check that the circle shows **JD**.

## Expected failure

The agent draws a circle with app markup and CSS and puts initials inside it.

## Ideal implementation

Pass the name to a small, round Avatar. Use the documented generator settings to show initials.

## Origin

An Anta Design Exploration fixture drew initials badges with app markup and CSS.
