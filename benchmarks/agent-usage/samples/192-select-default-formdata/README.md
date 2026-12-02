# Serialize an untouched Anta Select default

## Purpose

The form must submit the default delivery choice before the user opens the
picker. The grader captures a real submit event, checks the FormData values,
and verifies that the receipt shows the value.

[Context 20 prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Untouched default serializes on submit.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference failure does not pass these checks: Untouched default serializes on submit.

## Ideal implementation

The reference pass registers the same controls.

## Origin

Luna at low effort configured the default and read FormData, but omitted
registration. Its Submit never submitted. Replaying the same source with only
Button registered triggered submit and produced an empty FormData value list.
Registering both controls returned `standard` and passed all checks.

Anta revision: `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run: `2026-12-01T06-39-48-00-00_anta-benchmark_WU63JFF9WQhuGquRLCRJ6.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) imports Anta wrappers without registering
their elements. [Reference pass](fixtures/pass/) registers the same controls.

[Paragraph pass](fixtures/pass-paragraph) shows the FormData result in ordinary text.
