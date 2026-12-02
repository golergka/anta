# Submit profile settings from a toolbar

The starter has a profile form that reads FormData. The task adds an Anta
Country selector and a Save button outside the form. The grader selects
Canada and checks the form submission and receipt separately from Anta use.

[Reference failure](fixtures/fail-native/) uses a native Select while
preserving correct form behavior. [Reference pass](fixtures/pass/) uses Anta
Select and submits from outside the form. The [disconnected Save fixture](fixtures/fail/)
shows a separate failure where the external button never submits.

[Existing-project prompt](prompt.md) · [Browser grader](grader.mjs)

The [native fixture](fixtures/fail-native-use/) verifies behavior independently of Anta use.
