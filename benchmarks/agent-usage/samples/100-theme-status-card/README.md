# Theme-aware status card

Test actual light/dark contrast and semantic status presentation.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Expected failure

Hard-coded status colors become low contrast in one mode or the theme switch changes semantics.

## Valid alternatives

Anta Card and Tag, or equivalent theme-aware status composition with measured contrast.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
