Add a query filter to a search sidebar. Use an Anta Input labeled **Text**.
Add an Anta Select labeled **Choice**. Offer **A** and **B**.

Start with empty text and select **A**. Below the controls, show the current
text and choice on separate lines. Update each line with the corresponding
control's `onValueChange` callback. The text line must update as the user
types. The choice must stay selected when the user clears the text.
