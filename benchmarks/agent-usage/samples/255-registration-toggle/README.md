# Submit a device serial only when registration is enabled

The grader checks the unchecked receipt, an empty enabled field, and a
second submission after entering a valid serial.

[Reference failure](fixtures/fail-entered-serial/) preserves empty-field
validation but never updates the receipt for a valid serial. [Reference pass](fixtures/pass/)
reports the serial after valid input. The [validation fixture](fixtures/fail/)
covers a separate failure where an empty serial is allowed.

Luna at low effort reported no serial when unchecked and showed an error
when checked but empty. After typing SN-42, the field displayed that value,
but submitting left the receipt at Serial: none. A replay reproduced all
three outcomes.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-17-01-00-00_anta-draft-trial_ar6oy2huv6EwtckLfKiP8b.eval`.
