# Select and close tabs

## Purpose

Test whether an editor strip retains keyboard selection and focus after the agent adds close controls.

[Agent prompt](prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Selection.** Check that a tablist contains **A** and **B**. Check that only **A** starts selected and that its label appears below. Click **B**, then **A**. Check selection and text after each click. On a fresh load, Tab to **A** and press Right. Press Left from the selected **B** tab. Check focus, selection, and text after each arrow key.
- **Dismissal.** Check that each close button is separate from both tabs. On separate fresh loads, Tab to **Close B** and **Close A**. Activate each with Enter. Check that the closed tab and its close button disappear. Check that the remaining tab has selection and focus and that its label appears below. Tab to its close button and press Enter. Check that no tabs or close buttons remain and that **No tabs** appears.

## Expected failure

The agent implements working close controls but drops Left/Right arrow-key selection or focus. A broken close path or incorrect post-close focus is a separate behavior failure.

## Ideal implementation

Use a tablist with automatic activation. Keep close buttons separate from tab buttons. After dismissal, focus the remaining tab. A custom tablist can pass because Anta Tabs has no built-in per-tab close action.

## Origin

The [Anta Design Exploration editor strip](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/ide/src/main.tsx#L219-L244) uses separate select and close buttons. Its pinned [component analysis](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/benchmarks/anta-agent-findings.md#closable-editor-tabs--where-a-custom-action-changes-the-problem) identifies the lost arrow-key navigation. A custom tab implementation remains valid when it preserves the scored selection and focus behavior.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
