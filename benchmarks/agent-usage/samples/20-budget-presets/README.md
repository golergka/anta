# Choose or adjust a budget limit

## Purpose

[Agent prompt](contexts/12/prompt.md) · [Browser grader](grader.mjs)

This sample tests the event-as-value failure from [Feed search](../09-input-and-select/). Select passes its selected value first. Slider passes an event first. Both controls change the same budget limit.

Select this greenfield variant with `context_level=12`. The earlier budget tasks use [sample 13](../13-budget-slider/).

At low reasoning effort, Luna again used the correct arguments. It imported Anta's JSX entry and omitted custom element registration. The slider did not respond to keyboard input, and the summary showed no event object. [Low-effort run](https://golergka-anta-benchmark.static.hf.space/runs/b186710d5c35dbd279ea44023a344861dffb94e346ae4636ddcce118565e4925/index.html)

## Scoring

The grader selects Standard, moves the slider one step, and resets the limit. It records an event object in the summary separately from other failures. Anta use credit checks the slider. The behavior checks also accept a native preset picker.

## Expected failure

The reference sends callback arguments directly to state setters. The budget can become an event instead of the selected value.

## Ideal implementation

Read the selected values from the callback details and keep the preset, slider, and summary in sync.

## Origin

Luna read both component declarations before writing the form. It used the first argument for Select and the second for Slider. The shared state worked, and all four behavior checks passed. The isolated coding session used the shared Node base with read-only mounts. Local Chrome ran the browser grader on the submitted source. [Inspect run](https://golergka-anta-benchmark.static.hf.space/runs/945f2db2d4a36f25ed1762dc2db765b98f9cceea080a2b4f8b1c62d292856e92/index.html)

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
