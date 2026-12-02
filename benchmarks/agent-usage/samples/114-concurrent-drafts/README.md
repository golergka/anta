# Commit only the focused inline draft

## Purpose

Build two inline-editable profile rows from an empty React app: **Team name: Atlas** and **Region: East**. Open both edits and type drafts **Orion** and **West** without committing either. Press Enter in the Team name field. Commit only Atlas → Orion, keep the Region draft West open, then press Enter in Region and commit East → West.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Enter commits only the focused row and preserves the other draft.
- The second draft commits independently.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

Shared draft or form state commits both rows or discards the unfocused draft. Valid alternatives use independent per-row draft state.

## Ideal implementation

Keep a separate draft for each row and commit only the focused row.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
