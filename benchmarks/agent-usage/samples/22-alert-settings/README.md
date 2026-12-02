# Preview alert settings

## Purpose

[Agent prompt](contexts/15/prompt.md) · [Browser grader](grader.mjs)

This sample tests [event-as-value](../09-input-and-select/) on a Switch and an Input. The fields share one JSON preview. The grader changes all three fields and toggles alerts in both directions. It checks the values shown in the preview.

The failure reference stores the Switch event as the alert setting. The preview then shows an object in place of the boolean. The other two settings still work.

The [recipient failure fixture](fixtures/fail-recipient) stores the Input event instead of the typed address. The field shows `[object InputEvent]`. The preview contains an event object where it should contain a string.

The default-effort submission used the correct callback arguments. The first grader missed its preview because the label and JSON had separate parents. The corrected grader gave the unmodified submission full credit. [Default-effort run](https://golergka-anta-benchmark.static.hf.space/runs/5efce7208c0762fc48ceeb26d72cd178d8fc4f403dfe189f781c9f9dfd636741/index.html)

## Scoring

The grader records these behavior checks:

- Starts with the expected settings.
- Selecting SMS updates the channel.
- Changing the recipient updates the preview.
- Turning alerts on stores true.
- Turning alerts off stores false.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference stores the Switch event as the alert state rather than the requested boolean.

## Ideal implementation

Store the requested Switch state and selected values instead of callback events.

## Origin

Luna reproduced the recipient failure at low reasoning effort. A replay of the unmodified submission confirmed both symptoms in Chromium. The other four behavior checks passed. [Low-effort run](https://golergka-anta-benchmark.static.hf.space/runs/7927c33e59db0107f4956b815afa2844ef7aea315ebc57b18222a7322d9ed4c9/index.html)

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

The [recipient failure fixture](fixtures/fail-recipient) stores the Input event instead of the typed address. The field shows `[object InputEvent]`. The preview contains an event object where it should contain a string.
