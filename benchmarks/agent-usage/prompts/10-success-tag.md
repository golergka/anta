# Show a success tag

## Purpose

Test whether the agent looks up the named success tone for Tag.

## Agent prompt

Show one Anta Tag labeled **Passed**. Use Anta’s built-in semantic tone for success.

## Scoring

- **Use.** Check that the rendered Tag uses the named `success` tone.
- **Appearance.** Check that **Passed** is visible.

## Expected failure

The agent passes an unsupported tone name such as `positive`. A literal CSS color fails the named-tone check but does not reproduce this error.

## Ideal implementation

Use Tag with `label="Passed"` and `tone="success"`.

## Origin

An Anta Design Exploration editor used `positive` for a success tag.
