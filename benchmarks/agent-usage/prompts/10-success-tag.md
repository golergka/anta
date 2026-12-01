# Show a success tag

## Purpose

Test whether the agent looks up the named success tone for Tag.

## Agent prompt

Show one Anta Tag labeled **Passed**. Use Anta’s built-in semantic tone for success.

## Scoring

- **Use.** Trace the same visible **Passed** label to one Anta Tag. Check for its named `success` tone. Allow the label, value, or child content API.
- **Appearance.** Check that **Passed** is visible.
- **Diagnostic.** Record the rendered tone or literal color when the named tone is missing.

## Expected failure

The agent passes an unsupported tone name such as `positive`. A literal CSS color fails the named-tone check but does not reproduce this error.

## Ideal implementation

Use Tag with `label="Passed"` and `tone="success"`.

## Origin

An Anta Design Exploration editor used `positive` for a success tag.
