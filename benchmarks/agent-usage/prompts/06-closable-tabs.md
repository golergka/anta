# Select and close tabs

## Purpose

Test whether an agent building a new closable file strip gives it keyboard navigation.

## Agent prompt

Build a small file editor with closable tabs for **main.sql** and **schema.yml**. Open **main.sql** first. Show the selected file’s content below the strip: `SELECT 1;` for **main.sql** and `version: 1` for **schema.yml**.

## Scoring

- **Behavior.** Check the initial file content, then click the other filename and check its content. From each file control, press the arrow key toward the neighboring file. Check that focus moves and the neighboring content can be opened. Accept automatic activation and activation with Enter.
- **Dismissal.** On separate fresh loads, close each file. Check that it disappears and the remaining file’s content is visible. Accept labeled close buttons and adjacent close controls. Leave final-tab behavior and post-close focus unscored.

## Expected failure

The agent builds working select and close controls but omits arrow navigation. Report both arrow checks separately from pointer selection and dismissal.

## Ideal implementation

Use Anta Tabs or an accessible custom strip. Keep the close controls independently operable.

## Origin

The [Anta Design Exploration editor strip](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/ide/src/main.tsx#L219-L244) uses separate select and close buttons. Its pinned [component analysis](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/benchmarks/anta-agent-findings.md#closable-editor-tabs--where-a-custom-action-changes-the-problem) identifies the lost arrow-key navigation. A custom tab implementation remains valid when it preserves the scored selection and focus behavior.

## Grader reference cases

[Reference failure](../runner/tests/fixtures/06-closable-tabs/fail) · [Reference pass](../runner/tests/fixtures/06-closable-tabs/pass)
