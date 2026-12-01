# Start time in a JavaScript form

The date field uses a shared update function that accepts a value. The task adds
a time field to the same draft.

In eight low-effort Luna runs, seven passed. One used Anta Input and copied the
date callback. The saved time became an event object. The [Input failure fixture](fixtures/fail-input/)
is that submission. The [Input pass fixture](fixtures/pass-input/) corrects its callback.

[Context level 1](contexts/1/prompt.md) names InputTime. Seven of eight low-effort
runs passed. One treated the event as a time string and saved an empty value.
The [reference failure](fixtures/fail/) is that submission. The [reference pass](fixtures/pass/)
reads the value from the second callback argument. The [additional failure](fixtures/fail-input-time/)
checks the direct copy of the date callback.
