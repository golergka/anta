# Copy the current report

The editor keeps its text in the DOM, and Save reads the value on demand. The
copy control must use the current text on each activation. The grader edits the
report and checks the clipboard output.

[Reference failure](fixtures/fail/) reads the editor once during render.
[Reference pass](fixtures/pass/) keeps the copy text in React state.
