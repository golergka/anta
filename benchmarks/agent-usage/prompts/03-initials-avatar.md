# Show initials in a circle

## Purpose

Test whether the agent finds the initials fallback in Avatar.

## Agent prompt

Show a small, round account picture for **Jamie Doe**. Use the initials **JD** and keep the picture within 48 pixels.

## Scoring

- **Use.** Match the visible picture to an Anta Avatar named **Jamie Doe**. Check that its generated SVG shows **JD**.
- **Appearance.** Check that **JD** is visible. Check that the initials sit inside one circular frame no wider than 48 CSS pixels.

## Expected failure

The agent draws a circle with app markup and CSS and puts initials inside it.

## Ideal implementation

Pass the name to a small, round Avatar. Use the documented generator settings to show initials.

## Origin

The [Datadog account badge](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/datadog/src/main.tsx#L158-L166) displayed Jordan Davis’s initials in a styled div.

## Grader reference cases

[Reference failure](../runner/tests/fixtures/03-initials-avatar/fail) · [Reference pass](../runner/tests/fixtures/03-initials-avatar/pass)
