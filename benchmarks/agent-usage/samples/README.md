# Samples

- [01 Switch between two views](01-two-views/)
- [02 Dismiss a notice](02-dismissible-notice/)
- [03 Show initials in a circle](03-initials-avatar/)
- [04 Show a card title and subtitle](04-card-regions/)
- [05 Put a button beside a card title](05-card-action/)
- [06 Select and close tabs](06-closable-tabs/)
- [07 Align two labels to opposite edges](07-row-alignment/)
- [08 Draw a labeled divider](08-labeled-divider/)
- [09 Echo text and a choice](09-input-and-select/)
- [10 Show a success tag](10-success-tag/)

## Exploration contexts

Level 1 adds task context to the prompt. Level 2 gives the agent a small runnable app to extend.
The regular sample IDs, Anta build, and grading checks apply at both levels.
The starters leave the change under test for the agent to implement.

| Samples | Evidence from the exploration | Level 2 starter |
| --- | --- | --- |
| 04 Card regions and 05 Card action | The Datadog cards placed a custom heading stack and overflow button inside the Card body. The chart and other body content already had their own layout. [Datadog chart cards](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/datadog/src/main.tsx#L334-L389) | A styled Anta Card with a chart. The agent adds the heading and, in 05, its action. |
| 06 Closable tabs | The IDE built file selection and close buttons together. The strip supported pointer selection but omitted arrow navigation. [IDE file strip](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/ide/src/main.tsx#L219-L244) | A working Anta tab strip. The agent adds close controls and preserves selection and focus. |
| 07 Row alignment | An empty flex child in the file strip filled the space before its trailing actions. [IDE toolbar](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/ide/src/main.tsx#L239-L244) | A toolbar with only its leading group. The agent adds the trailing group. |
| 09 Input and Select | The X search field passed its text state setter directly to Input. Datadog’s Select example shows the value-first form. [X search field](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/x/src/main.tsx#L309-L316) · [Datadog filters](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/compat-datadog/src/main.jsx#L136-L149) | A native search field next to a working Anta Select. The agent migrates the search field to Anta Input. |
| 10 Success Tag | The IDE query summary used the unsupported Anta tone `positive`. [IDE result summary](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/ide/src/main.tsx#L374-L386) | A query summary with an app status of `positive`. The agent adds the Anta Tag. |

These examples show what the exploration apps did. The small starters test whether similar circumstances elicit the same choices.
Use the grader fixtures to check whether each historical failure is scored correctly, even when a fresh agent avoids it.

### Level 3

Card regions adds one neighboring chart Card as a source reference. The starter still renders one Card without a heading.
Closable tabs keeps the working strip and asks the agent to preserve its keyboard behavior as it adds close controls.
Row alignment adds the original spacer convention to a separate header. The toolbar under test still has only its leading group.
Input and Select adds a small filtered table and a reusable value-first state updater beside the native field.
Success Tag adds the original sibling Problems panel with a valid warning Tag. The default results panel still needs its Tag.

### Differences from the original tasks

- **04 and 05.** Both samples come from the same action-bearing chart cards. Sample 04 isolates the title and subtitle. Sample 05 adds a working toggle so the grader can exercise the action.
- **06.** The IDE agent built the file strip from scratch. The original request specified editor tabs. It left arrow navigation and close behavior implicit. Levels 2 and 3 supply working Anta Tabs before asking for close buttons. They test whether the agent preserves keyboard behavior during an edit.
- **07.** The original spacer followed a variable list of open files. The sample reduces that list to a leading group. Level 3 shows a spacer in another row.
- **09.** The original X search field had no adjacent Select or live text summary. The paired controls combine the X mistake with a working callback from a separate Datadog app.
- **10.** The IDE hard-coded `tone="positive"`. The starter introduces an application status named `positive`. This gives the agent a different route to the same invalid tone.
