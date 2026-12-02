# Preview a schedule

## Purpose

[Agent prompt](contexts/14/prompt.md) · [Browser grader](grader.mjs)

This trial tests the event-as-value failure from [Feed search](../09-input-and-select/) with two related fields. InputDate passes the date as its first callback argument. InputTime passes an event first. Both fields update the schedule preview.

The [crash reference](fixtures/fail-crash) also feeds the event back into InputTime. The field throws before the preview can display the event.

Both Luna runs used the correct callback arguments. The first grader required an accessible region name and missed both visible previews. With that check corrected, both saved submissions passed all four behavior checks in Chromium. [Low-effort run](https://golergka-anta-benchmark.static.hf.space/runs/7badbffccc0977063f73dc4b9ab9e415683e590702c6595cd168b7400c736551/index.html) · [Default-effort run](https://golergka-anta-benchmark.static.hf.space/runs/20af6782161b0b92d5225320d4501900df20c6e2fd84f3127373f793eaecd8dc/index.html)

## Scoring

The grader changes the date and hour, then checks the preview after each edit. It records an event string separately from other failures. The reset check verifies that the initial date and time return. Anta use credit checks InputTime.

## Expected failure

The reference sends callback arguments directly to the date and time setters. The preview can receive an event instead of a value.

## Ideal implementation

Read the date and time values from their callback details and show both in the preview.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

The [crash reference](fixtures/fail-crash) also feeds the event back into InputTime. The field throws before the preview can display the event.
