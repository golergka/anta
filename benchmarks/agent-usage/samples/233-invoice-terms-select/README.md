# Submit default and changed invoice terms

The starter has an invoice form with a Customer input. The task adds an
Anta field for payment terms. The grader submits Net 30 before opening the
picker, chooses Net 60, and verifies the new receipt.

[Reference failure](fixtures/fail/) leaves the picker unregistered.
[Reference pass](fixtures/pass/) registers the picker.

Luna at low effort imported the React Select wrapper and a granular entry
point that left its popup unregistered. The default `net30` submitted, but
Net 60 never became selectable. Changing the JSX import to the bundle made
both submissions pass.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-03-41-00-00_anta-draft-trial_nHTMyaCeVKrekHG4mBxoGn.eval`.

The [native select fixture](fixtures/fail-native-use/) exercises both submissions without
Anta and receives full behavior credit.
