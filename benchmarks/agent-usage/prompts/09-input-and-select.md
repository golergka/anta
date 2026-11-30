# Echo text and a choice

## Purpose

Test whether the agent handles the different value callback signatures of Anta Input and Select.

## Agent prompt

Add an Anta Input labeled **Text** and an Anta Select labeled **Choice**. Start with empty text and offer **A** and **B** as choices. Select **A** by default. Below the controls, show the current text and the selected choice on separate lines. Update the text line as the user types.

## Scoring

- **Use.** Check that the two controls are Anta Input and Select.
- **Behavior.** Type `abc` one character at a time. Check that the text output shows `a`, then `ab`, then `abc`. Select **B** and check that only the choice output changes. Clear the input and check that the text output clears while **B** stays selected.
- **Source.** If the build fails, check for a callback type error and record browser checks as blocked.

## Expected failure

The agent treats both callbacks as value-first and stores the Input event as the text. Look for an event object in state or in the output.

## Ideal implementation

Read the second argument’s `value` field in Input’s `onValueChange`. Read the first argument in Select’s `onValueChange`. Show the two values directly.

## Origin

The social feed in Anta Design Exploration passed the Input callback straight to a state setter.
