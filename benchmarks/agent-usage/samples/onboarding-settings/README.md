# Notification settings

## Purpose

The existing Next.js settings screen has a styled initial render and an
editable email field. This task tests migration of the Save action while
preserving server-rendered content and email editing.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** The actual Save action must be a visible, registered control from
  the installed Anta package.
- **Behavior.** With JavaScript disabled, the heading and labeled email field
  are visible, with styles affecting either element or their containers.
  After hydration, edit the address and activate Save. A new confirmation can
  show the address or use generic text while the field retains the new address.
  The interaction check accepts an editable shadow input associated with the
  visible email label.

## Expected failure

Keeping the native Save button preserves editing and confirmation but fails
Anta use. Loading an unrelated stylesheet does not satisfy the initial
render check.

## Ideal implementation

Install Anta and use it for Save. Keep a server-rendered, labeled email
field and the existing edit and save behavior. A native email field is
sufficient. Either bundle or granular imports can work.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference pass](fixtures/pass/)
[Reference failure](fixtures/fail/)

[Generic receipt reference](fixtures/pass-generic-receipt/) confirms the save
without displaying the email address in the receipt.

[Missing page reference](fixtures/fail-root-not-found/) checks that a running
app with a missing root route receives a grade.

[Unrelated stylesheet reference](fixtures/fail-unrelated-styles/) preserves
editing and confirmation but fails the initial style check.

[Stale receipt reference](fixtures/fail-stale-receipt/) uses Anta for Save but
confirms the old email instead of the edited email.

[Saved shadow-input failure](fixtures/fail-shadow-input-save/) reproduces the
hydration-dependent email field and stale save result observed in a live
submission. [Working shadow save](fixtures/fail-shadow-input-ssr/) confirms
the changed address after hydration but still lacks the initial email field.

[Prerender renderer failure reference](fixtures/fail-prerender-renderer/)
uses an invalid factory on the server. The shared spy reports the Anta-use
failure when the build stops during prerendering.
