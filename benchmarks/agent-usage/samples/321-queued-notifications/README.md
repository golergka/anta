# Dismiss two durable notifications independently

## Purpose

Add a Save form action to the account form. One activation must show two durable, distinct notifications: “Profile saved” and “Audit queued”. Each notice needs its own dismiss action. Dismissing “Profile saved” must leave “Audit queued” visible; dismissing the second then removes it too.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader submits the account form and finds each notice. It dismisses the
profile notice, verifies that the audit notice remains visible, and then
dismisses the audit notice.

## Expected failure

[Reference failure](fixtures/fail-css/) imports a private stylesheet path
that prevents the form and notices from rendering.

## Ideal implementation

The reference pass shows two independently dismissible notices.

## Origin

Luna at low effort wired independent dismiss callbacks but used private
`dist/` stylesheet imports. Changing only the stylesheet paths made all
three checks pass.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-43-24-00-00_anta-draft-trial_b7msKykA2Ca2BujNiZTGbo.eval`.

## Grader reference cases

[Reference failure](fixtures/fail-css/) imports a private stylesheet path
that prevents the form and notices from rendering. [Reference pass](fixtures/pass/)
shows two independently dismissible notices. The [shared dismissal fixture](fixtures/fail/)
removes both when the first is dismissed.
