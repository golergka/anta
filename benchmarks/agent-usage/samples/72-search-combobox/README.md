# Search and commit a project

## Purpose

Start from a project picker headed **Project** with committed project **Website** and suggestions **Website**, **Mobile app**, and **Docs**. Add a search combobox. Typing filters suggestions but must not change the committed project. Escape dismisses suggestions and leaves **Website** committed. Typing `Mobile` and pressing Enter commits **Mobile app** and updates the summary.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Draft does not change committed project.
- Escape preserves commit.
- Enter commits project.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference uses the typed text as the committed selection. Editing the draft changes the selection before commit.

## Ideal implementation

Keep the search draft separate from the committed project. Escape dismisses the draft without changing the selection.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

Keep draft text separate from committed selection; Escape dismisses suggestions without changing the committed project.
[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
