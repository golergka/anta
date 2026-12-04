# Select and close tabs

## Purpose

Test whether an agent building a new closable file strip gives it keyboard navigation.

[Agent prompt](prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Use Anta Tabs for the file strip.

- **Behavior.** Check the initial file content, then click the other filename and check its content. From each file control, press the arrow key toward the neighboring file. Check that focus moves and the neighboring content can be opened. Accept automatic activation and activation with Enter.

## Expected failure

The agent builds working select and close controls but omits arrow navigation. Report both arrow checks separately from pointer selection and dismissal.

## Ideal implementation

Use Anta Tabs or an accessible custom strip. Keep the close controls independently operable.

## Origin

The [Anta Design Exploration editor strip](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/ide/src/main.tsx#L219-L244) uses separate select and close buttons. Its pinned [component analysis](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/benchmarks/anta-agent-findings.md#closable-editor-tabs--where-a-custom-action-changes-the-problem) identifies the lost arrow-key navigation. A custom tab implementation remains valid when it preserves the scored selection and focus behavior.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
