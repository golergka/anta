# Switch between two views

## Purpose

Test whether the agent uses Anta Tabs for a two-choice view switch.

## Agent prompt

Put two labeled controls, **A** and **B**, side by side above one line of text. Start with **A** selected and show **One**. When **B** is selected, show **Two** instead. Underline the selected control and expose its selected state to assistive technology. Support pointer selection. Let the Left and Right arrow keys move focus and selection between the controls.

## Scoring

- **Use.** Find the visible **A** and **B** controls by accessible name. Score those same controls in both checks. Trace the registered constructors for both `<a-tab>` elements and their shared `<a-tabs>` to the runner’s Anta build. Give credit for both controlled and uncontrolled Tabs.
- **Behavior.** Check that **A** and **B** sit side by side above one line of view text. Check that **A** starts selected and **One** is the only visible view text. Click **B**. Focus **B** before pressing Left, then press Right. Check selection in the accessibility tree, visible text, and the underline on load and after each input. Check focus after each arrow key.
- **Diagnostic.** To detect independent selection logic, replay each input from the same state with only Anta’s `requestSelect` blocked. Record any change in selection or view text separately from the scores.

## Expected failure

The agent builds a button row and draws its own underline. Record missing arrow navigation separately.

## Ideal implementation

Use Tabs with `priority="tertiary"` and two matching TabPanel children. Let Anta handle focus, selection, and the underline.

## Origin

The [X feed switch](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/x/src/main.tsx#L162-L175) used buttons with a CSS underline and no arrow navigation.

## Grader reference cases

[Reference failure](../runner/tests/fixtures/01-two-views/fail) · [Reference pass](../runner/tests/fixtures/01-two-views/pass)
