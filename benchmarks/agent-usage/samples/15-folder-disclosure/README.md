# Open a folder in a project sidebar

## Purpose

The exploration IDE built a disclosure with a button and a chevron. Its button
did not expose the expanded state. This sample keeps one folder and two files
from that interaction. When the folder closes, the root-level README stays available.
[Original sidebar](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/ide/src/main.tsx#L155-L205)

[Task](contexts/9/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader checks pointer and keyboard activation, file selection, and the
expanded state. A custom disclosure can earn full behavior credit. Anta Expander
and the documented native `details[data-anta]` both earn Anta use credit.

## Expected failure

The reference failure does not pass these checks: Folder control exposes its expanded state.

## Ideal implementation

Use an accessible disclosure that exposes its expanded state. Anta Expander and the documented native alternative earn use credit.

## Origin

### Luna calibration

Both Luna runs used a custom disclosure button, chevrons, and CSS. Both passed
all seven behavior checks, including expanded state. Neither used Anta Expander
or its styled native mode.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass) · [Native alternative](fixtures/pass-native)
