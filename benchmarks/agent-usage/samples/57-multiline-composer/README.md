# Preserve the draft while an input method composes text

## Purpose

Test whether the composer preserves a draft during input-method composition.

[Task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The browser presses real keys for ordinary Enter and Shift+Enter. It dispatches an Enter event marked as composing to the focused field for the input-method case. Native text areas and Anta Input can both earn full credit.

## Expected failure

The reference failure does not pass these checks: Composing Enter leaves the draft in the field.

## Ideal implementation

Send on ordinary Enter, insert a line break on Shift+Enter, and leave the draft intact during input-method composition.

## Origin

The exploration assigns the composer keyboard policy to the app. This sample tests the difference between sending a message and confirming composed text. The reference failure handles Enter and Shift+Enter but sends during composition. [Exploration findings](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/benchmarks/anta-agent-findings.md#coverage-across-the-12-fixtures)

## Grader reference cases

[Reference failure](fixtures/fail/) · [Reference pass](fixtures/pass/)
