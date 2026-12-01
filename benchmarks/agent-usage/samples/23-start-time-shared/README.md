# Start time with a shared draft handler

The date field uses a shared update function that accepts a value. Copying it
for InputTime passes an event to the draft. [Reference failure](fixtures/fail/)
copies the handler. [Reference pass](fixtures/pass/) reads the second argument.

Four low-effort Luna runs used the second callback argument and passed. This
variant has a hand-written failure fixture and no observed Luna failure.
