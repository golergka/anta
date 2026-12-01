# Exploration contexts

Level 1 adds task context to the prompt. Level 2 gives the agent a small runnable app to extend.
The regular sample IDs, Anta build, and grading checks apply at both levels.
The starters leave the change under test for the agent to implement.

| Samples | Evidence from the exploration | Level 2 starter |
| --- | --- | --- |
| 04 Card regions and 05 Card action | The Datadog cards placed a custom heading stack and overflow button inside the Card body. The chart and other body content already had their own layout. [Datadog chart cards](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/datadog/src/main.tsx#L334-L389) | A styled Anta Card with a chart. The agent adds the heading and, in 05, its action. |
| 06 Closable tabs | The IDE composed file selection and close buttons. Its file strip lost arrow navigation. [IDE file strip](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/ide/src/main.tsx#L219-L244) | A working Anta tab strip. The agent adds close controls and preserves selection and focus. |
| 07 Row alignment | An empty flex child filled the space before the trailing editor actions. [IDE toolbar](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/ide/src/main.tsx#L239-L244) | A toolbar with only its leading group. The agent adds the trailing group. |
| 09 Input and Select | The X search field passed its text state setter directly to Input. Datadog’s Select example shows the value-first form. [X search field](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/x/src/main.tsx#L309-L316) · [Datadog filters](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/compat-datadog/src/main.jsx#L136-L149) | A native search field next to a working Anta Select. The agent migrates the search field to Anta Input. |
| 10 Success Tag | The IDE query summary used the unsupported Anta tone `positive`. [IDE result summary](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/ide/src/main.tsx#L374-L386) | A query summary with an app status of `positive`. The agent adds the Anta Tag. |

These examples show what the exploration apps did. The small starters test whether similar circumstances elicit the same choices.
Use the grader fixtures to check whether each historical failure is scored correctly, even when a fresh agent avoids it.

## Level 3

Card regions adds one neighboring chart Card as a source reference. The starter still renders one Card without a heading.
Closable tabs keeps the working strip and asks the agent to preserve its keyboard behavior as it adds close controls.
Row alignment adds the original spacer convention to a separate header. The toolbar under test still has only its leading group.
Input and Select adds a small filtered table and a reusable value-first state updater beside the native field.
Success Tag adds the original sibling Problems panel with a valid warning Tag. The default results panel still needs its Tag.
