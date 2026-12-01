# Select a region and update its readout

Add a region Select to an existing settings panel. The selected region must
update a dependent timezone readout and a reset action must restore the default.

[Agent task and starter](contexts/20/) · [Browser grader](grader.mjs)

The grader checks the initial default, pointer selection, dependent readout,
and reset. Registered Anta Select earns use credit; a native select is a valid
behavioral alternative.

The expected failure is treating Select's value-first callback as event-first,
leaving the readout stale or storing an event-like value. Do not require a
particular callback spelling when behavior is correct.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
