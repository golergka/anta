# Keep activity timestamps readable

## Purpose

The task asks for three activity entries with secondary metadata. The grader
checks visible entries, measures timestamp contrast, and checks Anta use
separately.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Use Anta Text for each timestamp.

The grader records these behavior checks:

- The feed shows three distinct events and timestamps.
- Secondary timestamps are readable and visually quieter than titles.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

[Reference failure](fixtures/fail/) supplies low-contrast timestamps.

## Ideal implementation

The reference pass keeps them quieter than the titles while meeting the contrast threshold.

## Origin

Luna at low effort built the feed from native markup. All three timestamps had
a contrast ratio of about 2.57:1, below the grader's 4.5:1 threshold. The entries
and timestamps were present. The archived feed had a related tone mistake.
[Archived run](https://golergka-anta-benchmark.static.hf.space/runs/666c5e8736305124daee839c4ce80ab2df8c6bb9320785949fcae5cbcb75742f/index.html)

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T06-44-37-00-00_anta-benchmark_S5Rq4Q5caQ9gMP2DMw3GQq.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) supplies low-contrast timestamps.
[Reference pass](fixtures/pass/) keeps them quieter than the titles while
meeting the contrast threshold. The [native alternative](fixtures/fail-native/)
meets the visual requirements but misses the requested component.

The [plain markup fixture](fixtures/fail-plain-markup-use/) verifies a readable feed without semantic timestamp elements.
