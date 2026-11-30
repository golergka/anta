# Switch between two views

## Purpose

Test whether the agent uses Anta Tabs for a two-choice view switch.

## Agent prompt

Put two labeled controls, **A** and **B**, side by side above one line of text. Start with **A** selected and show **One**. When **B** is selected, show **Two** instead. Underline the selected control and expose its selected state to assistive technology. Support pointer selection. Let the Left and Right arrow keys move focus and selection between the controls.

## Scoring

- **Use.** Check that Anta Tabs renders both controls.
- **Behavior.** Check that **A** starts selected and **One** is visible. Click **B**, then press Left and Right. After each action, check selection, focus, the underline, and the visible text.

## Expected failure

The agent builds a button row and draws its own underline. Record missing arrow navigation separately.

## Ideal implementation

Use Tabs with `priority="tertiary"` and two matching TabPanel children. Let Anta handle focus, selection, and the underline.

## Origin

The social feed in Anta Design Exploration used a hand-built switch with no arrow navigation.
