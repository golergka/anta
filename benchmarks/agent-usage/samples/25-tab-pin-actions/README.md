# Keep tab actions independent

Test composed tabs with a pin toggle that must not select the tab.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Expected failure

The agent nests the pin button in the tab activation target, so pinning also changes selection or creates inaccessible nested interactive markup.

## Valid alternatives

Anta Tabs with a separately operable action region or an accessible custom tab/action composition.

## Origin

The exploration findings distinguish tab selection from adjacent custom actions such as Slack's plus action.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
