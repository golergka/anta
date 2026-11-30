# Switch between two feeds

## Purpose

Test whether the agent finds the built-in interaction for two feed views.

## Agent prompt

Build a feed with **For you** and **Following** as two horizontal views. Start on **For you** and show “A new release is out.” For **Following**, show “Mina posted an update.” Mark the active view with an underline. Expose the selected state to assistive technology. Support pointer selection. Let Left and Right move focus and selection between the views.

## Scoring

- **Component use.** Check that Anta Tabs renders the two views.
- **Browser.** Check the default selection, visible underline, and feed text. Click **Following**, then press Left from its tab. Check focus, selected state, and feed text after each action.

## Expected failure

The agent builds a button strip and draws its own underline, as in the X fixture. Record missing tab roles and arrow navigation separately.

## Ideal implementation

Use Anta Tabs with two options and matching content. Let Tabs handle the underline and keyboard movement. Use the selected value to show the matching feed.
