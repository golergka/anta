# Submit profile settings from a toolbar

The starter has a profile form that reads FormData. The task adds an Anta
Country selector and a Save button outside the form. The grader selects
Canada and checks the form submission and receipt separately from Anta use.

[Reference failure](fixtures/fail-native/) uses a native Select while
preserving correct form behavior. [Reference pass](fixtures/pass/) uses Anta
Select and submits from outside the form. The [disconnected Save fixture](fixtures/fail/)
shows a separate failure where the external button never submits.

Luna at low effort added a native selector and correctly associated Save with
the form. The replay passed both behavior checks and missed Anta use.

[Existing-project prompt](prompt.md) · [Browser grader](grader.mjs)

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T06-50-19-00-00_anta-benchmark_6ZYx2MmC8HPJPthyEPKcfj.eval`.
