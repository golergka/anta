# Keep incomplete time edits honest

An incomplete manual time edit must show an accessible error without producing a false time; a later correction clears it.
[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)
[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[InputTime reference](fixtures/pass-input-time) covers the segmented control.

## Scoring

- **Use.** Use Anta Input or InputTime for the reminder time.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
