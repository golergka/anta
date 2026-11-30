# Dismiss a workspace notice

## Purpose

Test whether the agent finds Anta’s dismissible notice.

## Agent prompt

Build a workspace screen with a full-width notice above the **General** heading. Show “Maintenance starts at 18:00.” in the notice. Give the notice a close control named **Dismiss**. Let the user dismiss it with a pointer or keyboard. Keep **General** visible after dismissal.

## Scoring

- **Component use.** Check that Anta Banner provides the notice and its built-in dismiss control.
- **Browser.** On fresh loads, dismiss the notice once by pointer and once with Enter. Check that the notice hides and **General** stays visible.

## Expected failure

The agent builds a notice and close button by hand, as in Slack and Datadog.

## Ideal implementation

Use Banner with the maintenance message. Use its default dismiss control and uncontrolled dismissal. Render **General** outside the Banner.
