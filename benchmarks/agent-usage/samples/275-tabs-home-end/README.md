# Move between message tabs with Home and End

## Purpose

In an empty React app, build tabs for Inbox, Mentions, and Saved, initially Inbox. With a tab focused, Home must select Inbox and End must select Saved. Each move must update the visible panel and the selected tab semantics.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader presses End from Inbox and Home from Saved. It checks the
selected tab and its associated visible panel. Tab names may include counts.
Home and End exercise the Tabs keyboard contract for moving to the first and
last enabled tabs. The visible panel shows whether the app applies the selection.

## Expected failure

[Reference failure](fixtures/fail/) leaves Tabs and TabPanel unregistered.

## Ideal implementation

The reference pass registers both and applies key requests.

## Origin

Luna at low effort supplied all three panels, but the unregistered controls
prevented both keyboard transitions. Changing only the Anta import to the
bundle made both checks pass.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-30-18-00-00_anta-draft-trial_WpWwVozKUaZePYhDU5iEL5.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) leaves Tabs and TabPanel unregistered.
[Reference pass](fixtures/pass/) registers both and applies key requests.
