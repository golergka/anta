# Registered Anta Slider keyboard behavior

## Purpose

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

The pass/fail references differ only in the Anta entry point. The grader checks exact default, step, Home, and End behavior.

## Scoring

The grader records these behavior checks:

- The visible default is 40.
- ArrowRight, Home, and End update the value.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference imports Slider without registering its element. Keyboard adjustment cannot complete.

## Ideal implementation

Register Slider and apply the requested keyboard values within the specified range.

## Origin

Luna at low effort used the Anta bundle and passed both keyboard checks in
context 20. Retain this as a control for range limits and increments.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T06-47-44-00-00_anta-benchmark_EA7FsVKKeaoNx6XoRuivNt.eval`.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
