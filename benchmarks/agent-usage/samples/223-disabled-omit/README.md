# Omit disabled Region from the profile receipt

This is a passing control. The existing form keeps a visible Region value
while its control is disabled. The grader checks the disabled state and
captures native FormData when the form submits.

[Reference failure](fixtures/fail/) adds Region to the receipt anyway.
[Reference pass](fixtures/pass/) reports the enabled country and omits Region.

Luna at low effort preserved the disabled value and submitted only the
country. Both checks passed on replay.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-14-47-00-00_anta-draft-trial_KuSHbJAF7RM48fTLL7kqNF.eval`.

The [native fixture](fixtures/fail-native-use/) verifies behavior independently of Anta use.
