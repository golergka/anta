# Omit disabled Region from the profile receipt

## Purpose

This is a passing control. The existing form keeps a visible Region value
while its control is disabled. The grader checks the disabled state and
captures native FormData when the form submits.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- The disabled Region keeps its visible value.
- Submit includes the enabled country and omits Region.

Anta use requires a registered Anta menu associated with each selector.
The Region check reads the named control. The receipt can explain why Region
is absent, and the submit control can use another label.

## Expected failure

[Reference failure](fixtures/fail/) adds Region to the receipt anyway.

## Ideal implementation

The reference pass reports the enabled country and omits Region.

## Origin

Luna at low effort preserved the disabled value and submitted only the
country. Both checks passed on replay.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-14-47-00-00_anta-draft-trial_KuSHbJAF7RM48fTLL7kqNF.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) adds Region to the receipt anyway.
[Reference pass](fixtures/pass/) reports the enabled country and omits Region.

The [native fixture](fixtures/fail-native-use/) verifies behavior independently of Anta use.
[Receipt prose](fixtures/pass-receipt-prose/) uses a different submit label and
explains the omission. [Westfield](fixtures/fail-westfield/) checks the exact
label. [Wrong Region](fixtures/fail-wrong-region/) puts West in a separate field.
