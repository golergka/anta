# Dismiss a notice

## Purpose

Test whether the agent finds Anta’s built-in notice and dismiss control.

## Agent prompt

Show a notice with the text **Example notice** and a close control named **Dismiss**. Let the user dismiss the notice by pointer or keyboard.

## Scoring

- **Use.** Check that Banner renders the notice and provides its dismiss control.
- **Behavior.** On separate fresh loads, click **Dismiss** and activate it with Enter. Check that the notice is visible before activation and hidden afterward.

## Expected failure

The agent hand-builds both the notice and its close control.

## Ideal implementation

Use Banner with the message and its built-in dismiss control. Let Banner manage dismissal.

## Origin

Two Anta Design Exploration apps used custom notice markup and close buttons.
