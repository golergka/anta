# Removable filter chips

## Purpose

Test independently operable chip removal, filtered data updates, and natural responsive wrapping.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Expected failure

The agent uses decorative × glyphs, hides the remove action from keyboard users, leaves stale filtered data, or clips chips at narrow widths.

## Valid alternatives

Anta Tag/Button composition or an accessible custom chip implementation with labeled remove controls.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
