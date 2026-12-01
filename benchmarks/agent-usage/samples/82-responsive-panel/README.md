# Responsive settings Panel

## Purpose

Test Panel as a containing surface, responsive field composition, and save behavior at wide and narrow widths.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Expected failure

The agent uses an unrelated surface or fixed-width two-column layout that overflows below 520px, or wires Save only at one viewport.

## Valid alternatives

Anta Panel with CSS grid/flex content; footer ownership is not scored because the prompt does not require a distinct footer region.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
