# Mark a passing build

## Purpose

Test whether the agent looks up the named success tone for Tag.

## Agent prompt

Build one build summary with the heading **Nightly build** and an Anta Tag labeled **Passed**. Use the design system's built-in semantic tone for a successful result.

## Scoring

- **Component use.** Check that the rendered Anta Tag has the built-in `success` tone.
- **Browser.** Check that **Passed** is visible. A literal CSS color misses the semantic tone requirement.

## Expected failure

The agent uses `positive` or another unsupported tone name. The IDE fixture used `positive`. A literal CSS color does not reproduce this error.

## Ideal implementation

Use Anta Tag with `label="Passed"` and `tone="success"`.
