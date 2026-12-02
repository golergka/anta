# Start time in a JavaScript form

The date field uses a shared update function that accepts a value. The task adds
a time field to the same draft.

The [Reference failure](fixtures/fail/) passes the event to the time formatter.
The [Reference pass](fixtures/pass/) reads the value from the second argument.
The [Input failure](fixtures/fail-input/) and [Input pass](fixtures/pass-input/)
fixtures check the same callback distinction with Anta Input. The [additional InputTime failure](fixtures/fail-input-time/) copies the date callback.

[Context level 1](contexts/1/prompt.md) retains the historical level ID. Its current prompt matches the default.
