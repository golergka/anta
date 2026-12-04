# Keep the Activity route while filtering

## Purpose

In an empty React app, build tabs for Overview and Activity with a visible Filter field. Selecting Activity must set the `view=activity` query while keeping the filter independent. Typing “error” after switching tabs must preserve Activity selection and show the filtered Activity list.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader selects Activity, checks the route and selected state, and types
a filter. It checks the resulting visible records against those present before
filtering. The filter does not need a URL parameter.

## Expected failure

[Reference failure](fixtures/fail/) leaves Anta Tabs unregistered.

## Ideal implementation

The reference pass registers them and keeps the filter independent.

## Origin

Luna at low effort wired the route and filter correctly. The unregistered
Tabs prevented Activity from opening. Changing only the Anta import to the
bundle made the route and filtered list pass.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-25-11-00-00_anta-draft-trial_n9UNT5TQgRqfavM2dZGfdf.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) leaves Anta Tabs unregistered.
[Reference pass](fixtures/pass/) registers them and keeps the filter independent.
