# Submit a plan choice

Add a plan Select to the existing checkout form. The existing Submit action
must keep working and display a receipt built from FormData. Entering a choice
with the keyboard must update the receipt and the named field must serialize.

[Agent task and starter](contexts/20/) · [Browser grader](grader.mjs)

The grader checks default value, keyboard entry, and actual FormData receipt.
Registered Anta Select and native select are both valid. The task deliberately
does not prescribe the implementation or callback signature.

The expected failure is a hand-built non-form menu or a select whose visible
state changes but whose named value is absent from FormData.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
