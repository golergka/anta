# Link report disclosures to the URL

## Purpose

In an empty React app, build a small report with “Summary” and “Details” expanders. The open panel is controlled by the `section` query in the visible URL. Clicking Details must update `section=details` and reveal only Details. If the page is cleanly reloaded at `section=summary`, only Summary is open.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader opens Details and checks the query and both disclosure states.
It then loads a clean Summary URL and verifies that only Summary opens.

## Expected failure

[Reference failure](fixtures/fail/) renders the requested state without
registering the expander.

## Ideal implementation

The reference pass registers it.

## Origin

Luna at low effort read the query correctly on reload. Activating Details
never changed the route because the expander was unregistered. Replacing
only the Anta import with the bundle made both checks pass.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-25-11-00-00_anta-draft-trial_n9UNT5TQgRqfavM2dZGfdf.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) renders the requested state without
registering the expander. [Reference pass](fixtures/pass/) registers it.

The [native expander fixture](fixtures/fail-native-use/) verifies the URL behavior without Anta.
