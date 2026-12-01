# Echo text and a choice

## Purpose

Test whether the agent handles the different value callback signatures of Anta Input and Select.

## Agent prompt

Add an Anta Input labeled **Text** and an Anta Select labeled **Choice**. Start with empty text and offer **A** and **B** as choices. Select **A** by default. Below the controls, show the current text and the selected choice on separate lines. Update the text line as the user types.

## Scoring

- **Use.** Trace the visible **Text** field to Anta Input. Trace the options opened by **Choice** to Anta Menu and MenuItem. Allow the public custom Select trigger.
- **Behavior.** Check that **Text** starts empty and **A** starts selected. Find the echo lines below the controls. Type `abc` one key at a time. Check the text echo after each key. Check that the choice echo stays **A**. Open **Choice** and check that it offers **A** and **B**. Select **B** and check that both echoes show the expected values on separate lines. Clear **Text** and check that its echo clears while **B** stays selected and visible.
- **Diagnostic.** If the echo fails, record type errors and browser errors. Score the visible behavior independently of type errors.

## Expected failure

The agent treats both callbacks as value-first and stores the Input event as the text. Look for an event object in state or in the output.

## Ideal implementation

Read the second argument’s `value` field in Input’s `onValueChange`. Read the first argument in Select’s `onValueChange`. Show the two values directly.

## Origin

The social feed in Anta Design Exploration passed the Input callback straight to a state setter.
