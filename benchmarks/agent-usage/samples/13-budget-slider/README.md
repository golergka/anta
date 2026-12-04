# Update a budget with a slider

## Purpose

This experiment tests the event-as-value failure class from [09 Feed search](../09-input-and-select/) on a numeric Anta control.

[Standalone task](contexts/6/prompt.md) · [Preset picker task](contexts/7/prompt.md) · [Browser grader](grader.mjs)

The failing reference displays `Limit: [object CustomEvent]` after a key press. In two parallel trials, Luna read the second callback argument and kept the budget numeric.

## Scoring

The grader moves the slider in both directions and checks the budget summary after each step. It records whether the summary contains an event object. The reference failure feeds the callback’s first argument directly into numeric state.

Level 7 also checks the preset picker.

## Expected failure

The reference passes the event argument into the budget state. The summary receives an event instead of a number.

## Ideal implementation

Read the value from the Slider callback detail and store it as the numeric budget.

## Origin

[Standalone run](https://golergka-anta-benchmark.static.hf.space/runs/6c6ecf39ccb4a02b1c19c71abc49fef778b9e92055d6b3c966a27aa5edcd7914/index.html) · [Archived migration run](https://golergka-anta-benchmark.static.hf.space/runs/849c5bfb907c68e662db012591a5ec29950af30b067fe485f98e2ee1cd3f9fcc/index.html)

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

Level 7 also checks the preset picker. See the [preset pass](fixtures/pass-context-7)
and the [preset failure](fixtures/fail-context-7).
