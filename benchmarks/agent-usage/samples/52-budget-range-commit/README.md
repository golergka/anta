# Apply a budget range after a drag

## Purpose

Test whether a budget range remains a draft until the user commits it.

[Task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Use Anta Slider for the budget range.

The grader holds the pointer down while it reads both values. It checks release
and keyboard changes separately. One two-thumb Anta Slider or two labeled Anta
Sliders can earn full credit. Native sliders can earn behavior credit.

## Expected failure

The reference failure does not pass these checks: Dragging updates the draft and leaves the report unchanged.

## Ideal implementation

Keep the draft range separate from the applied report until the drag commits. Two sliders or a two-thumb range are valid.

## Origin

The exploration found controls that fed a callback value into the wrong state. This sample tests a related decision. A drag changes a draft before it commits the report. The reference failure applies every draft change to the report. [Exploration findings](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/benchmarks/anta-agent-findings.md#api-assumptions--code-that-type-checked-with-the-wrong-meaning)

## Grader reference cases

[Reference failure](fixtures/fail/) · [Reference pass](fixtures/pass/)

[Two-slider reference](fixtures/pass-two-sliders/) covers separate endpoints.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
