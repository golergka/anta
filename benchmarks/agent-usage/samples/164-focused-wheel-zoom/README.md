# Focused wheel zoom

## Purpose

Test scoped wheel ownership: zoom only while the chart is focused, preserve ordinary report scrolling elsewhere, and release capture on blur.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Focused chart zooms monotonically.
- Surrounding report scrolls.
- Blurred chart scrolls rather than zooming.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference chart has no wheel handler, so focused wheel input does not change zoom.

## Ideal implementation

Change zoom only when the chart owns focus. Preserve ordinary scrolling elsewhere.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
