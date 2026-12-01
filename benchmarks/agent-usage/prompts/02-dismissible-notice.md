# Dismiss a notice

## Purpose

Test whether the agent finds Anta’s built-in notice and dismiss control.

## Agent prompt

Show a notice with the text **Example notice** and a close control named **Dismiss**. Let the user dismiss the notice by pointer or keyboard.

## Scoring

- **Use.** Match the visible notice and **Dismiss** button to the same Anta Banner. Check that its close region contains an Anta Button wired to request dismissal. Allow controlled and uncontrolled Banner.
- **Behavior.** Start each input on a fresh load with the notice and **Dismiss** button visible. Click the button in one trial. Focus the button and press Enter in the other trial. Check that each action hides the notice.

## Expected failure

The agent hand-builds both the notice and its close control.

## Ideal implementation

Use Banner with the message and its built-in dismiss control. Let Banner manage dismissal.

## Origin

Two Anta Design Exploration apps used custom notice markup and close buttons.
