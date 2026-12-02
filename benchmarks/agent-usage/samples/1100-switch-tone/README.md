# Selected-only switch tone

## Purpose

An existing settings page has a brand-colored switch and a neutral switch. The
new switch needs the brand appearance when selected and the neutral appearance
when unselected. The grader compares rendered track and thumb colors to the
existing controls in both states and checks independent toggling.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Starts off.
- Off matches neutral.
- On matches brand.
- Switches are independent.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference failure does not pass these checks: off matches neutral.

## Ideal implementation

The reference pass uses `toneScope="selected"`.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail/) uses the existing brand switch's `tone`
without limiting it to the selected state. [Reference pass](fixtures/pass/)
uses `toneScope="selected"`. The [CSS pass](fixtures/pass-css/) sets the off-state colors directly.
Equivalent rendered solutions are also accepted.
