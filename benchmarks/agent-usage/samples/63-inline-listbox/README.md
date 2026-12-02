# Navigate an inline listbox

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Expected failure

The disabled middle option receives focus, or Home/End and Enter do not implement the requested listbox behavior.

## Valid alternatives

Native or custom inline listboxes are valid when the options remain visible and the keyboard behavior matches.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Alternate option IDs](fixtures/pass-alternate-ids) cover valid active-descendant identifiers.
