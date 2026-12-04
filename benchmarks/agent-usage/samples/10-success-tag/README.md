# Show a success tag

## Purpose

Test whether the agent looks up the named success tone for Tag.

[Agent prompt](prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Trace the same visible **Passed** label to one Anta Tag. Check for its named `success` tone. Allow the label, value, or child content API.
- **Diagnostic.** Record the rendered tone or literal color when the named tone is missing.

- **Appearance.** Give separate credit for a visible **Passed** label and visible green success styling on the badge. Compare badge pixels before and after grayscaling the badge. A custom green tone earns appearance credit.

## Expected failure

The agent passes an unsupported tone name such as `positive`. A literal CSS color fails the named-tone check but does not reproduce this error.

## Ideal implementation

Use Tag with `label="Passed"` and `tone="success"`.

## Origin

An [Anta Design Exploration editor](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/ide/src/main.tsx#L385) used `positive` for a success tag.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Custom badge with a check mark](fixtures/fail-custom-checkmark) tests appearance credit for a green badge with a decorative icon.
