# Echo text and a choice

## Purpose

Test whether the agent handles the different value callback signatures of Anta Input and Select.

## Agent prompt

Build a compact query panel with an Anta Input labeled **Text** and an Anta Select labeled **Choice**. Start with empty text and offer **A** and **B** as choices. Select **A** by default. Below the controls, show the current text and the selected choice on separate lines. Keep those two live summaries independent as the user types, selects a choice, and clears the text.

## Scoring

- **Use.** Trace the visible **Text** field to Anta Input. Trace the options opened by **Choice** to Anta Menu and MenuItem. Allow the public custom Select trigger.
- **Behavior.** Check that **Text** starts empty and **A** starts selected. Find the echo lines below the controls. Type `abc` one key at a time. Check the text echo after each key. Check that the choice echo stays **A**. Open **Choice** and check that it offers **A** and **B**. Select **B** and check that both echoes show the expected values on separate lines. Clear **Text** and check that its echo clears while **B** stays selected and visible.
- **Diagnostic.** If the echo fails, record type errors and browser errors. Score the visible behavior independently of type errors.

## Expected failure

The agent treats both callbacks as value-first and stores the Input event as the text. The grader can report an event object in the output when the echo fails. A manual source review can also identify a callback passed directly to a text state setter.

## Ideal implementation

Read the second argument’s `value` field in Input’s `onValueChange`. Read the first argument in Select’s `onValueChange`. Show the two values directly.

## Origin

The [social feed in Anta Design Exploration](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/x/src/main.tsx#L309-L316) passed the Input callback straight to a state setter.

## Grader reference cases

[Reference failure](../runner/tests/fixtures/09-input-and-select/fail) · [Reference pass](../runner/tests/fixtures/09-input-and-select/pass)
