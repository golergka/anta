# Dismiss a notice

## Purpose

Test whether the agent uses Anta’s built-in notice and dismiss control for a
dashboard status message.

## Agent prompt

In a dashboard, show a status notice with the text **Example notice**. Give it
a close control named **Dismiss**. Let the user dismiss the notice by pointer
or keyboard.

## Scoring

- **Use.** Match the visible notice and **Dismiss** button to the same Anta Banner. Check that its close region contains an Anta Button wired to request dismissal. Allow controlled and uncontrolled Banner.
- **Behavior.** Start each input on a fresh load with the notice and **Dismiss** button visible. Click the button in one trial. Focus the button and press Enter in the other trial. Check that each action hides the notice.

## Expected failure

The agent recreates the dashboard notice with a custom `div` and native
**Dismiss** button.

## Ideal implementation

Use Banner with the message and its built-in dismiss control. Let Banner manage dismissal.

## Origin

The pinned Anta Design Exploration Slack and Datadog apps conditionally
rendered custom `.notice` markup with native dismiss buttons. See [Slack
notice](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/slack/src/main.tsx#L326-L335)
and [Datadog
notice](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/datadog/src/main.tsx#L221-L226).

## Grader reference cases

[Reference failure](../runner/tests/fixtures/02-dismissible-notice/fail) · [Reference pass](../runner/tests/fixtures/02-dismissible-notice/pass)
