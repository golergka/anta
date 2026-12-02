# Undo archive actions independently

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Expected failure

Two archive operations share one undo state, so undoing one restores the wrong message or both messages.

## Valid alternatives

Per-message keyed state or equivalent independent action state is valid; timing is intentionally unscored.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Alternative passing fixture](fixtures/pass-alternative) covers nested row labels and alternate notice text.
