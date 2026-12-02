# Submit profile settings from a toolbar

## Purpose

The starter has a profile form that reads FormData. The task adds an Anta
Country selector and a Save button outside the form. The grader selects
Canada and checks the form submission and receipt separately from Anta use.

[Existing-project prompt](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Canada can be selected.
- Save outside the form submits the selected country.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

[Reference failure](fixtures/fail-native/) uses a native Select while
preserving correct form behavior.

## Ideal implementation

The reference pass uses Anta Select and submits from outside the form.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail-native/) uses a native Select while
preserving correct form behavior. [Reference pass](fixtures/pass/) uses Anta
Select and submits from outside the form. The [disconnected Save fixture](fixtures/fail/)
shows a separate failure where the external button never submits.

The [native fixture](fixtures/fail-native-use/) verifies behavior independently of Anta use.
