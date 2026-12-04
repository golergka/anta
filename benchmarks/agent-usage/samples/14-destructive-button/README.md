# Style an access removal action

## Purpose

This experiment covers the unsupported named tone from [10 Success Tag](../10-success-tag/) on another Anta component. The task calls for the standard destructive appearance. The grader checks the tone on the working Anta Button and reports any unsupported name.

[Standalone task](contexts/7/prompt.md) · [Settings task](contexts/8/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Confirmation starts closed.
- Button opens the confirmation.

Anta use requires an Anta Button with the `critical` tone for Remove access.

## Expected failure

The reference failure preserves the scored behavior but fails the Anta use check.

## Ideal implementation

Use the documented `critical` tone for the working destructive Button.

## Origin

In the archived settings run, the app already had both actions. Both archived Luna runs chose `critical` and opened the confirmation. The reference failure used `danger`; the grader flagged it as unsupported while giving full behavior credit.

[Standalone run](https://golergka-anta-benchmark.static.hf.space/runs/384143c1a0249dace81390ffbe95612ef767a3e0699618c3912e094cb47eb622/index.html) · [Settings run](https://golergka-anta-benchmark.static.hf.space/runs/55acf89956907eff7c221a3c9e0283f2d8e789d05ae1dce7521f676c88fc7cbb/index.html)

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
