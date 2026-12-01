# Reviewable export notice

## Purpose

Test Banner composition with an independent review action, controlled re-showing, and distinct message/detail state.

[Agent prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Both notice messages and the dismiss control belong to one registered Anta Banner.
- **Behavior.** Review reveals the detail without dismissing; dismiss hides the notice; Show export notice restores it with the second message; review works again.

## Expected failure

The agent hand-builds a notice, lets Review dismiss it, or fails to control the second message when reopening.

## Origin

Archived Slack and Datadog Banner findings: https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/benchmarks/anta-agent-findings.md#feed-tabs--an-existing-interaction-rebuilt-from-html

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Wrong message after reopening](fixtures/fail-restore-message) retains Banner and isolates the message-state error.
