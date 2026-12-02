# Panel maximize preserves children

## Purpose

Test documented Anta Panel maximize/restore behavior and child-state preservation.

[Context prompt](contexts/21/prompt.md) · [Browser grader](grader.mjs)

[Unregistered reference](fixtures/fail-unregistered/)

## Scoring

The grader records these behavior checks:

- Maximize fills the viewport.
- Maximize preserves the note value.
- Restore returns to the workspace and preserves the note.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference clears the note whenever the panel changes size.

## Ideal implementation

Keep the note state when the panel is maximized or restored.

## Origin

Luna at context 21 imported the components without registering them. The note
field and panel controls were unavailable. Replacing only the package import
with the bundle import passed all three browser checks.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Unregistered reference](fixtures/fail-unregistered/)
