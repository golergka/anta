# Escape from a tooltip inside a dialog

## Purpose

Build a small empty React app with an Open settings button. Opening it shows a Settings dialog with a Help button that has a tooltip containing “More information”. When Help is focused and the tooltip is visible, the first Escape must dismiss only the tooltip: the dialog remains open and Help keeps focus. A second Escape must close the dialog and restore focus to Open settings. Keep the behavior accessible and usable with a keyboard.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader opens Settings, focuses Help, and waits for the tooltip. The
first Escape closes the tooltip while Help keeps focus. The second Escape
closes Settings and returns focus to the opener.

## Expected failure

The first Escape fails to dismiss the tooltip while keeping the dialog open.
The current runner activates Anta before the agent starts.

## Ideal implementation

Register the dialog and tooltip. Dismiss the tooltip on the first Escape and the dialog on the second.

## Origin

Luna at context 20 left Dialog and Tooltip unregistered. Registering the
components alone still failed to preserve the two-stage Escape interaction.

## Grader reference cases

[Reference failure](fixtures/fail-as-observed/) replays the original app with
Anta registered. The [historical registration fixture](fixtures/fail/) leaves
the dialog unregistered. [Reference pass](fixtures/pass/) handles both keys.

[Missing dialog and tooltip](fixtures/fail-missing-both/) checks that the grader reports both missing components.
