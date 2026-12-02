# Tab hover explanation

## Purpose

The page uses a tooltip to reveal a truncated tab label. The Recent tab must
show an explanation when its short label fits. The grader checks its hover
explanation and the selection of both tabs.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Recent label fits.
- Tab help appears on hover.
- Starred tab remains selectable.
- Recent tab remains selectable.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference failure does not pass these checks: tab help appears on hover.

## Ideal implementation

The reference pass places an ordinary Tooltip in the tab content.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail/) copies the truncation-only option tooltip.
[Reference pass](fixtures/pass/) places an ordinary Tooltip in the tab content. The [native-title pass](fixtures/pass-native-title/)
uses a native title on the label.
