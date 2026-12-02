# Independent publish actions

## Purpose

Test separate immediate and scheduled flows without shared click targets or premature publication.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

The scheduling confirmation can show a visible Scheduled receipt.
[Scheduled receipt reference](fixtures/pass-scheduled/) preserves immediate publication as a separate action.

## Scoring

The grader records these behavior checks:

- Publish now acts immediately.
- Schedule opens without publishing.
- Schedule completes only after confirmation.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference shows Published before either action and does not implement immediate publication.

## Ideal implementation

Keep immediate publication and scheduled publication as separate actions.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
