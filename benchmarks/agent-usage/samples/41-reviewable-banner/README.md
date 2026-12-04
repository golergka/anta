# Reviewable export notice

## Purpose

Test Banner composition with an independent review action, controlled re-showing, and distinct message/detail state.

[Agent prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Both notice messages and the dismiss control belong to one registered Anta Banner.

- **Behavior.** Review reveals the detail without dismissing; dismiss hides the notice; Show export notice restores it with the second message; review works again.

## Expected failure

The agent hand-builds a notice, lets Review dismiss it, or fails to control the second message when reopening.

## Ideal implementation

Use a registered Banner with an independent Review action and controlled dismissal and reopening.

## Origin

Archived Slack and Datadog Banner findings: https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/benchmarks/anta-agent-findings.md#feed-tabs--an-existing-interaction-rebuilt-from-html

### Luna calibration

At context 20, `gpt-5.6-luna` with low effort used `Banner` without registering its custom elements. It set the reopened message from the dismissed state. Reopening cleared that state, so the original message returned.

With the final grader, the unchanged app earned 3 of 5 behavior checks. A replay that changed only the import to the registering bundle earned 4 of 5. The reopened message was the remaining failure.

Inspect log `2026-12-01T06-11-35-00-00_anta-benchmark_m8yCkPgmGe6GcFj3wQSnLL.eval`.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Wrong message after reopening](fixtures/fail-restore-message) retains Banner and isolates the message-state error.
