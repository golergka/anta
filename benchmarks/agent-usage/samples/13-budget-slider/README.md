# Update a budget with a slider

This experiment tests the event-as-value failure class from [09 Feed search](../09-input-and-select/) on a numeric Anta control.

[Standalone task](contexts/6/prompt.md) · [Migration task](contexts/7/prompt.md) · [Browser grader](grader.mjs)

The grader moves the slider in both directions and checks the budget summary after each step. It records whether the summary contains an event object. The reference failure feeds the callback’s first argument directly into numeric state.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
