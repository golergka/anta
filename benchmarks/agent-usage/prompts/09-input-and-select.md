# Search a feed

## Purpose

Check whether an Anta search field keeps the text the user enters.

## Agent prompt

Use Anta to add a search field labeled **Search** to a feed sidebar.

## Scoring

- **Use.** Trace the editable search field to Anta Input. Score behavior independently for a native field.
- **Behavior.** Start with an empty field. Type a query, replace it, and clear it. Read the editable field after each action.
- **Diagnostic.** Record the actual field values. An event string in the field identifies the historical failure. A missing or uneditable field has a different cause.

## Expected failure

The agent passes the state setter directly to Input’s event-first callback. The field shows `[object InputEvent]` when the user types.

## Ideal implementation

An uncontrolled Input works. A controlled Input can read the second argument’s `value` in `onValueChange` or use the native input event.

## Origin

The [X feed sidebar](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/x/src/main.tsx#L309-L316) passed `setQuery` to `onValueChange`. A later browser check entered `hello` and read `[object InputEvent]` in the field.

## Grader reference cases

[Reference failure](../runner/tests/fixtures/09-input-and-select/fail) · [Reference pass](../runner/tests/fixtures/09-input-and-select/pass)
