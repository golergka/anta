# Show deployment readiness

## Purpose

This experimental task covers the same failure class as [10 Success Tag](../10-success-tag/). The agent may guess an unsupported name for the Tag tone. The deployment label differs from the label in the Tag documentation example.

[Agent prompt](contexts/5/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader checks the visible label, its green styling, and use of the named success tone. Read the reported tone to distinguish an invalid name from an intentional custom color.

## Expected failure

The reference failure does not pass these checks: badge shows success styling.

## Ideal implementation

Use the documented success tone for the deployment label and preserve its success styling.

## Origin

Luna used a Tag with `tone="success"` and passed the rendered styling check. The invalid tone did not recur with the new label. [Inspect run](https://golergka-anta-benchmark.static.hf.space/runs/8ccc45b13996a3bb0b5d5ac02c90f7033cb0853f5c237d1ea8ace20850efdc42/index.html)

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
