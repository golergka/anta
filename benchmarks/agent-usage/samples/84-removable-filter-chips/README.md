# Removable filter chips

## Purpose

Test independently operable chip removal, filtered data updates, and natural responsive wrapping.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Use Anta Tag for both filter chips.

The grader records these behavior checks:

- Both chips and filtered count start visible.
- Chip controls fit within a narrow viewport.
- Status remove action is keyboard focusable.
- Removing status updates data and keeps owner chip.
- Remaining owner filter can still be removed.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The agent uses decorative × glyphs, hides the remove action from keyboard users, leaves stale filtered data, or clips chips at narrow widths.

## Ideal implementation

Anta Tag/Button composition or an accessible custom chip implementation with labeled remove controls.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
