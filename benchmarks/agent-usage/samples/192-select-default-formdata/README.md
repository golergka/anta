# Serialize an untouched Anta Select default

The form must submit the default delivery choice before the user opens the
picker. The grader captures a real submit event, checks the FormData values,
and verifies that the receipt shows the value.

[Reference failure](fixtures/fail/) imports Anta wrappers without registering
their elements. [Reference pass](fixtures/pass/) registers the same controls.

Luna at low effort configured the default and read FormData, but omitted
registration. Its Submit never submitted. Replaying the same source with only
Button registered triggered submit and produced an empty FormData value list.
Registering both controls returned `standard` and passed all checks.

[Context 20 prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

Anta revision: `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run: `2026-12-01T06-39-48-00-00_anta-benchmark_WU63JFF9WQhuGquRLCRJ6.eval`.

[Paragraph pass](fixtures/pass-paragraph) shows the FormData result in ordinary text.
