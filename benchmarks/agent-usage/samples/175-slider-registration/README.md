# Registered Anta Slider keyboard behavior

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

The pass/fail references differ only in the Anta entry point. The grader checks exact default, step, Home, and End behavior.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

Luna at low effort used the Anta bundle and passed both keyboard checks in
context 20. Retain this as a control for range limits and increments.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T06-47-44-00-00_anta-benchmark_EA7FsVKKeaoNx6XoRuivNt.eval`.

[Range failure](fixtures/fail-range) starts at 40 and increments by 10 but permits 110.

## Scoring

- **Use.** Use registered Anta Slider for the volume.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
