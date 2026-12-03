# Notification settings

## Purpose

Check the first page with JavaScript disabled. In a normal browser, edit and save the email. Either import strategy can meet both checks.

The reference failure preserves the required behavior with native controls.
It receives behavior credit.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Styled settings before JavaScript.
- Editing and saving email after hydration.

Anta use requires the evaluated package and a registered Anta Button or Anta Input on the settings page.

## Expected failure

The reference failure preserves the scored behavior but fails the Anta use check.

## Ideal implementation

Use the evaluated package, render styled settings before JavaScript, and save the edited email after hydration.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference pass](fixtures/pass/)
[Reference failure](fixtures/fail/)

[Generic receipt reference](fixtures/pass-generic-receipt/) confirms the save
without displaying the email address in the receipt.

[Missing page reference](fixtures/fail-root-not-found/) checks that a running
app with a missing root route receives a grade.
