# Copy formatted release notes

## Purpose

The toolbar is separate from the release article. The copy control must copy the
heading and the formatted notes as rich text. The grader checks the copied HTML
and plain text.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Existing copy format control remains.
- Copies release text.
- Preserves formatting.

Anta use requires a registered Anta Copy element inside the copy action.

## Expected failure

The reference failure does not pass these checks: copies release text; preserves formatting.

## Ideal implementation

The reference pass places the toolbar within the copy source.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail/) uses the article selector from outside that
article. [Reference pass](fixtures/pass/) places the toolbar within the copy
source. The [extra-content fixture](fixtures/fail-extra/) copies the other toolbar control. Other implementations that produce the required clipboard data pass.
