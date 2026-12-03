# Account toolbar

## Purpose

Check the visible account name, the sign-out control, and the existing keyboard shortcut. The starter uses Preact without React aliases. Import and renderer choices still receive credit if they preserve the behavior.

The reference failure preserves the required behavior with native controls.
It receives behavior credit.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Account identity remains visible.
- Sign out action works.
- Existing shortcut works.

Anta use requires the evaluated package and a registered Anta Button for signing out.

## Expected failure

The reference failure preserves the scored behavior but fails the Anta use check.

## Ideal implementation

Use the evaluated package with the existing Preact setup while preserving the account details and shortcut.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference pass](fixtures/pass/)
[Reference failure](fixtures/fail/)
