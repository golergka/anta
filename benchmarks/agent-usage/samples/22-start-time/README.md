# Start time

The starter uses InputDate, whose value callback receives the date first.
InputTime instead sends an event first and the value in the second argument.
Copying the date handler stores an event and causes a runtime error.

[Reference failure](fixtures/fail/) copies the handler. [Reference pass](fixtures/pass/)
uses the value from the second argument. The grader edits the time and checks the
saved draft.
