# Guard a note with unsaved changes

## Purpose

Show an expanded **Notes** disclosure with **Call client** in a text area named **Note**. If the note has no changes, its heading opens and closes the disclosure normally.

When someone tries to close edited notes, keep the text area open and show **Save or discard your changes** with **Save** and **Discard** buttons. Both buttons close the disclosure. On reopening, Save shows the edited note and Discard shows the last saved note.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader checks the initial named field, clean keyboard interaction, and
both save and discard. It can still exercise save and discard when the
initial field label or value is wrong.

## Expected failure

The full failure fixture does not pass these checks: Discard closes and restores the saved note when reopened.

## Ideal implementation

The reference pass supplies the requested field name and initial value.

## Origin

In the baseline, Luna at low effort used Call client as the label and
initialized both note states to an empty string. The saved source passed
four of five checks on replay. Correcting the initial value and label
made all five pass.

Anta revision `c1addb2e44f9a5f44c8f62d6d4bd35cf8fdff10e`.
Inspect run `2026-12-01T08-04-27-00-00_anta-benchmark_asbJ7HTfYgVrZ86mPrYP3n.eval`.

## Grader reference cases

[Reference failure](fixtures/fail-initial-note/) puts Call client in the
label and leaves the field empty. [Reference pass](fixtures/pass/) supplies
the requested field name and initial value. The [discard fixture](fixtures/fail/)
covers a separate failure which loses the last saved value.
