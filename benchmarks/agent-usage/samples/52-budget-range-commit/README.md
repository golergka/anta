# Apply a budget range after a drag

The exploration found controls that fed a callback value into the wrong state. This sample tests a related decision. A drag changes a draft before it commits the report. The reference failure applies every draft change to the report. [Exploration findings](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/benchmarks/anta-agent-findings.md#api-assumptions--code-that-type-checked-with-the-wrong-meaning)

The grader holds the pointer down while it reads both values. It checks release and keyboard changes separately. A two-thumb range or two labeled sliders can earn full credit.

[Task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

[Reference failure](fixtures/fail/) · [Reference pass](fixtures/pass/)

[Two-slider reference](fixtures/pass-two-sliders/) covers separate endpoints.

## Scoring

- **Use.** Use Anta Slider for the budget range.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
