# Password recovery in a sign-in form

The target mistake is making password recovery another submit action. It can
receive focus, but activating it validates the empty Email field.

The grader focuses the visible action and presses Enter. It checks the resulting
URL and watches for validation and submit events. It accepts either accessible
role used by a link and checks for Anta separately.

[Reference failure](fixtures/fail/) uses an Anta submit button. [Reference pass](fixtures/pass/)
uses an Anta navigation action.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)
