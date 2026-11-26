# Switch and close editor files

Build an editor strip with three open files in this order: `app.ts`, `api.ts`, and `readme.md`. Start with `app.ts` active. Show the active filename below the strip. Let the user select a file with a pointer. Let Left and Right move focus and selection between file tabs.

Give each file a separate, keyboard-accessible close control named **Close** followed by the filename. When the user closes an inactive file, keep the active file selected and return focus to its tab. When the user closes the active file, select and focus its next neighbor, or its previous neighbor at the end. When no files remain, show **No files open**.
