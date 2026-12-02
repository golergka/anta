# Link report disclosures to the URL

The grader opens Details and checks the query and both disclosure states.
It then loads a clean Summary URL and verifies that only Summary opens.

[Reference failure](fixtures/fail/) renders the requested state without
registering the expander. [Reference pass](fixtures/pass/) registers it.

Luna at low effort read the query correctly on reload. Activating Details
never changed the route because the expander was unregistered. Replacing
only the Anta import with the bundle made both checks pass.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-25-11-00-00_anta-draft-trial_n9UNT5TQgRqfavM2dZGfdf.eval`.

The [native expander fixture](fixtures/fail-native-use/) verifies the URL behavior without Anta.
