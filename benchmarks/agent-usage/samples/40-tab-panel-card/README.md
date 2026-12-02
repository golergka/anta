# Settings panel card

## Purpose

Give the Settings tab content the same padded white card treatment as the Summary panel. Keep the tab strip above the card, and keep both tabs working.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Tab strip stays outside the card.
- Profile starts visible.
- Profile has card treatment.
- Security tab shows its content.
- Security has card treatment.
- Profile tab restores its content.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

[Reference failure](fixtures/fail/) wraps the
panels under a different parent from the strip.

## Ideal implementation

The reference pass places the card treatment inside each panel.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

The task adds the existing card treatment to tab content. The grader checks the
card surface and both tab panels. [Reference failure](fixtures/fail/) wraps the
panels under a different parent from the strip. [Reference pass](fixtures/pass/)
places the card treatment inside each panel.
The [panel class pass](fixtures/pass-panel-class/) applies the same treatment
directly to each panel.
The [controlled selection failure](fixtures/fail-controlled/) uses a post-change
callback to control the tab strip.
