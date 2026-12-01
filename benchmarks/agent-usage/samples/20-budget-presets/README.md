# Choose or adjust a budget limit

[Agent prompt](contexts/12/prompt.md) · [Browser grader](grader.mjs)

This sample tests the event-as-value failure from [Feed search](../09-input-and-select/). Select passes its selected value first. Slider passes an event first. Both controls change the same budget limit.

The grader selects Standard, moves the slider one step, and resets the limit. It records an event object in the summary separately from other failures. Anta use credit checks the slider. The behavior checks also accept a native preset picker.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

Select this greenfield variant with `context_level=12`. The earlier budget tasks use [sample 13](../13-budget-slider/).
