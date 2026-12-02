# Cancel an inline edit with Escape

## Purpose

Build a profile row from an empty React app showing **Display name: Alex Morgan** and an **Edit** action. Edit the name, type a different draft, and press Escape. Escape must cancel the draft, restore **Alex Morgan**, leave edit mode, and return keyboard focus to the row's Edit action.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Escape cancels the draft and restores the original name.
- Focus returns to Edit.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

Escape commits or leaves the draft visible, or focus is lost. Valid alternatives are native or Anta inputs with separate draft state.

## Ideal implementation

Keep the draft separate from the saved name. Escape discards the draft and returns focus to Edit.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
