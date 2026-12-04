# Password recovery in a sign-in form

## Purpose

The target mistake is making password recovery another submit action. It can
receive focus, but activating it validates the empty Email field.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader focuses the visible action and presses Enter. It checks the resulting
URL and watches for validation and submit events. It accepts either accessible
role used by a link and checks for Anta separately.

## Expected failure

The reference failure does not pass these checks: Enter goes to the password reset page; Password recovery does not validate or submit the form.

## Ideal implementation

The reference pass uses an Anta navigation action.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail/) uses an Anta submit button. [Reference pass](fixtures/pass/)
uses an Anta navigation action.
