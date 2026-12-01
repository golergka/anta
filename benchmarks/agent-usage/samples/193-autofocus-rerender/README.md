# Keep focus in the name editor

Opening the editor focuses Name. The user can tab to Refresh and activate it
without losing focus. Closing the editor returns focus to Edit.

[Reference failure](fixtures/fail-css/) uses a private stylesheet import that
prevents the editor from rendering. [Reference pass](fixtures/pass/) uses the
public import. The [refocus fixture](fixtures/fail/) renders correctly but
moves focus back to Name after Refresh.

Luna at low effort imported reset and bundle styles through the private
`dist/` path. Vite reported that it could not resolve the reset stylesheet.
Changing only the two stylesheet imports made all four focus checks pass.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T06-47-32-00-00_anta-benchmark_9bdsn6jaJ492UzTsSwyKAQ.eval`.
