# Dismiss a popover without losing toggle state

## Purpose

Test whether a popover preserves independent notification settings across dismissal.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Both settings use Anta Switch controls.

The grader checks independent toggle changes, Escape dismissal, outside-click
dismissal, and persistence after both reopenings. Each dismissal must hide
the popover. The outside-click check uses a point outside the popover and its
trigger. Anta use is scored separately.

## Expected failure

Dismissal can reset a toggle or an outside click can leave the popover open.
The reference failure resets both toggles when the popover opens and does not
close it on an outside click.

## Ideal implementation

Keep the toggle state independent from the popover's open state. Close the
popover on Escape and outside clicks. Native and custom popovers are valid.

## Origin

The available sample record does not establish a production origin.

## Grader reference cases

The reference failure resets both settings and ignores outside clicks. The
reference pass preserves the settings and handles both dismissal paths.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Native switch reference](fixtures/fail-native-switches) passes behavior and fails Anta use. It uses accessible switches and
dismisses on an outside click. The grader checks each dismissal even if the
toggles fail. In that case, it records why it could not verify persistence.

[Native popover reference](fixtures/pass-native-popover) uses Anta switches.
