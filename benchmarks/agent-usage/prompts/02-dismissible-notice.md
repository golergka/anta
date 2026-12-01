# Dismiss a notice

## Purpose

Test whether the agent uses Anta Banner to render and dismiss a
dashboard status message.

## Agent prompt

Show a status notice that says **Example notice**, with a **Dismiss** button.

## Scoring

- **Use.** Match the visible notice and **Dismiss** button to the same Anta Banner. Activate **Dismiss** and check that the registered Banner emits its close request. Accept its built-in control and actions that use its public dismissal mechanism, including controlled Banners.
- **Behavior.** Start each input on a fresh load with the notice and **Dismiss** button visible. Click the button in one trial. Focus the button and press Enter in the other trial. Check that each action hides the notice.

## Expected failure

The agent recreates the dashboard notice with a custom `div` and native
**Dismiss** button.

## Ideal implementation

Use Banner with its built-in dismiss control or an action marked `data-banner-dismiss`.

## Origin

The pinned Anta Design Exploration Slack and Datadog apps conditionally
rendered custom `.notice` markup with native dismiss buttons. See [Slack
notice](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/slack/src/main.tsx#L326-L335)
and [Datadog
notice](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/datadog/src/main.tsx#L221-L226).

## Grader reference cases

[Reference failure](../runner/tests/fixtures/02-dismissible-notice/fail) · [Reference pass](../runner/tests/fixtures/02-dismissible-notice/pass)
