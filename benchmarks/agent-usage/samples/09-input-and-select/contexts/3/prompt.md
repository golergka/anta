Migrate the **Text** search field in the existing saved-query filters to
Anta Input. Connect its `onValueChange` callback to the existing filter state.
Keep the Anta Select labeled **Choice** with options **A** and **B**.

Start with empty text and **A** selected. Show the current text and choice on
separate lines below the controls. Update the text as the user types. Keep
the choice selected when the user clears the text.
