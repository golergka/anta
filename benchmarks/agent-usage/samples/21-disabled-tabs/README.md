# Skip a disabled tab

Test disabled-tab semantics, keyboard traversal, and wrap behavior with two usable views.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

- **Use.** Use registered Anta Tabs for the settings views.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.

The grader checks the disabled Notifications tab, pointer selection of Billing, and ArrowRight/ArrowLeft traversal that skips Notifications and wraps between Profile and Billing. It separately records Anta Tabs reuse when the registered component is used.

## Expected failure

The agent renders three ordinary buttons or treats the disabled tab as a selectable stop. Pointer behavior may work while keyboard traversal lands on Notifications or fails to wrap.

## Valid alternatives

The disabled item must expose disabled state and be skipped by keyboard navigation.

## Origin

The task extends the exploration feed and service-filter tab findings with a disabled middle option and explicit wrap behavior.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
