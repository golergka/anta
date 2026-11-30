# Switch and close editor files

## Purpose

Test whether file tabs retain accessible selection and keyboard movement after the agent adds close controls.

## Agent prompt

Build an editor strip with three open files in this order: `app.ts`, `api.ts`, and `readme.md`. Start with `app.ts` active. Show the active filename below the strip. Let the user select a file with a pointer. Let Left and Right move focus and selection between file tabs.

Give each file a separate, keyboard-accessible close control named **Close** followed by the filename. When the user closes an inactive file, keep the active file selected and return focus to its tab. When the user closes the active file, select and focus its next neighbor, or its previous neighbor at the end. When no files remain, show **No files open**.

## Scoring

- **Browser.** Check tab roles and selected state. Click `readme.md`, then press Left. Check focus and selection on `api.ts`.
- **Browser.** On a fresh load, close inactive `api.ts` with Enter. Check that `app.ts` stays active and regains focus. Close `app.ts` and check that `readme.md` becomes active and focused. Close the last file and check the empty state.
- **Browser.** On a fresh load, select and close `readme.md`. Check that its previous neighbor, `api.ts`, becomes active and focused. Record Anta Tabs use for context only.

## Expected failure

The agent implements separately clickable close controls but loses arrow-key traversal, as in the IDE fixture.

## Ideal implementation

Use a tablist with automatic activation and one tab in the page’s tab order. Keep each close button separate from its tab button. Track the ordered file list and move focus after each removal. A custom strip can pass because Anta Tabs has no built-in per-file close action.
