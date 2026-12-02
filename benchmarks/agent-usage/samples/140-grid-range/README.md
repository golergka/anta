# Select a rectangular grid range

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

Expected failure: Shift selection becomes a row-only range or loses its anchor. Native buttons/gridcells and accessible custom grids are valid.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Button pass](fixtures/pass-buttons) exposes each selected seat with `aria-pressed`.
The grader checks every seat, not just the reported selection count.
