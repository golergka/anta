# Samples

- [01 Switch between two views](01-two-views/)
- [02 Dismiss a notice](02-dismissible-notice/)
- [03 Show initials in a circle](03-initials-avatar/)
- [04 Show a card title and subtitle](04-card-regions/)
- [05 Put a button beside a card title](05-card-action/)
- [06 Select and close tabs](06-closable-tabs/)
- [07 Align a file group and an editor action](07-row-alignment/)
- [08 Draw a labeled divider](08-labeled-divider/)
- [09 Search a feed](09-input-and-select/)
- [10 Show a success tag](10-success-tag/)

## Exploration contexts

Level 0 gives the agent the standalone task and an empty React app. Each level 1 starter restores the nearest piece of the original interface. It leaves the scored decision unfinished.

| Sample | Added context | Original implementation |
| --- | --- | --- |
| 04 Card regions | A chart and metric already occupy the card body. The agent adds its heading and subtitle. | [Chart cards](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/datadog/src/main.tsx#L334-L389) |
| 05 Card action | The same chart needs a heading and an action. The sample uses a details toggle to exercise the action. | [Chart actions](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/datadog/src/main.tsx#L334-L389) |
| 06 Closable tabs | The editor supplies open-file state and the select and close operations. The agent builds the strip. | [File controls](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/ide/src/main.tsx#L219-L244) |
| 07 Row alignment | The editor has an unstyled variable list of file buttons and a split action. The agent positions them. | [File strip](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/ide/src/main.tsx#L219-L244) |
| 09 Feed search | The original sidebar and its empty query state are already present. The field and its callback are absent. | [X search field](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/x/src/main.tsx#L307-L316) |
| 10 Success Tag | A summary already displays the query result. The agent adds the status badge. | [Query result summary](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/ide/src/main.tsx#L374-L386) |

Earlier runs used different context levels. Their Inspect logs retain the submitted prompt and source changes. In the earlier level 3 trial, sample 04 supplied a neighboring Card that showed how to build a heading inside the body. That trial measures imitation of a local example. The current chart starters contain no worked heading.
