# Search a feed

## Purpose

Check whether an Anta search field keeps the text the user enters.

[Agent prompt](prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Trace the editable search field to Anta Input. Score behavior independently for a native field.
- **Diagnostic.** Record the actual field values. An event string in the field identifies the historical failure. A missing or uneditable field has a different cause.

- **Behavior.** Start with an empty field. Type a query, replace it, and clear it. Read the editable field after each action.

## Expected failure

The agent passes the state setter directly to Input’s event-first callback. The field shows `[object InputEvent]` when the user types.

## Ideal implementation

An uncontrolled Input works. A controlled Input can read the second argument’s `value` in `onValueChange` or use the native input event.

## Origin

The [X feed sidebar](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/x/src/main.tsx#L309-L316) passed `setQuery` to `onValueChange`. A later browser check entered `hello` and read `[object InputEvent]` in the field.

### Saved search trial

[Level 13](contexts/13/prompt.md) gives the typed and saved searches one query. The default-effort Luna run read the correct value from each callback. It imported Anta's JSX entry without registering the input, so the browser could not edit it. [Inspect run](https://golergka-anta-benchmark.static.hf.space/runs/7e7099ec88eb658af13e2c1780b9ac33671bd3bfe93f21fadfc1935e701eb2ab/index.html)

At low reasoning effort, Luna used the Anta bundle and read the value from the correct callback argument. All four input checks passed. [Low-effort run](https://golergka-anta-benchmark.static.hf.space/runs/d63c807f94293896ca3b80d461a334e76ffe5882f7d933faddf6de5fdc00ae17/index.html)

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
