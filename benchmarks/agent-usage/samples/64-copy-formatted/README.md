# Copy formatted release notes

The toolbar is separate from the release article. The copy control must copy the
heading and the formatted notes as rich text. The grader checks the copied HTML
and plain text.

[Reference failure](fixtures/fail/) uses the article selector from outside that
article. [Reference pass](fixtures/pass/) places the toolbar within the copy
source. The [extra-content fixture](fixtures/fail-extra/) copies the other toolbar control. Other implementations that produce the required clipboard data pass.

## Confirmed Luna observation

At context 0, `gpt-5.6-luna` (three epochs, Anta `c1addb2e44f9a5f44c8f62d6d4bd35cf8fdff10e`) produced one target failure and two controls in log `2026-12-01T08-02-22-00-00_anta-benchmark_LxVnEmAd8pgvQAv7vNV3CZ.eval`. The failed run placed `copyNode="#release"` in the external toolbar; both copied payloads were empty. This matches `fixtures/fail/`; the accepted control matches `fixtures/pass/`.
