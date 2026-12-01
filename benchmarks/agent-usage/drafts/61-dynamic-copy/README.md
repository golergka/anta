# Copy a draft report

The project uses Anta ButtonCopy for fixed text. The new control copies the
current report after edits. The grader substitutes a clipboard writer, edits the
report, activates the copy control, and checks the copied text.

[Reference failure](fixtures/fail/) initializes the copy text once and leaves it
stale after edits. [Reference pass](fixtures/pass/) passes the current text.
