# Reveal only the selected report panel

## Purpose

In an empty React app, build tabs for Overview and Activity with separate visible panels. Selecting Activity must preserve the tab strip’s selected state and reveal only the Activity panel; returning to Overview must hide Activity content and reveal Overview content.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader selects Activity and then Overview by pointer. Each selection
must expose exactly one panel associated with that tab.

## Expected failure

[Reference failure](fixtures/fail/) leaves the tab and panel elements
unregistered.

## Ideal implementation

The reference pass registers both.

## Origin

Luna at low effort supplied both panels and owned selection state, but
neither pointer action selected and revealed its panel. Changing only
the Anta import to the bundle made both transitions work.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-37-33-00-00_anta-draft-trial_DCFgQz5GN9rAiZ8jPmZfc6.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) leaves the tab and panel elements
unregistered. [Reference pass](fixtures/pass/) registers both.
