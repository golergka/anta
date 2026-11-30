# Select and close tabs

## Purpose

Test whether tabs retain keyboard selection and focus after the agent adds close controls.

## Agent prompt

Show two tabs, **A** and **B**, with **A** selected. Show the selected label below them. Support pointer selection. Let the Left and Right arrow keys move focus and selection between tabs. Give each tab a separate keyboard-accessible close button named **Close A** or **Close B**. When the user closes either tab, select and focus the remaining tab. When both tabs are closed, show **No tabs**.

## Scoring

- **Selection.** Check tab roles and that only **A** starts selected. Press Right from **A**, then Left from **B**. Check the focus, selected state, and text each time.
- **Dismissal.** On separate fresh loads, close inactive **B** and active **A** with Enter. Check that the remaining tab has selection and focus. Close the last tab and check for **No tabs**.

## Expected failure

The agent implements working close controls but drops arrow-key navigation.

## Ideal implementation

Use a tablist with automatic activation. Keep close buttons separate from tab buttons. After dismissal, focus the remaining tab. A custom tablist can pass because Anta Tabs has no built-in per-tab close action.

## Origin

The editor in Anta Design Exploration replaced the Anta strip with file buttons and lost arrow-key navigation.
