# Account toolbar

## Purpose

The existing Preact toolbar shows River Team and supports signing out with
a click or Alt+S. This task tests migrating the action to Anta while
preserving the existing app and both activation paths.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

- **Use.** The actual Sign out action must be a visible, registered control
  from the installed Anta package.
- **Behavior.** Click Sign out and, in a fresh browser context, press Alt+S.
  Each action must show the signed-out state. River Team stays visible
  initially and after each action.

## Expected failure

The native Sign out button preserves both sign-out paths and the account
name but fails Anta use. An unrelated Anta control does not earn migration
credit.

## Ideal implementation

Install Anta and use it for Sign out in the existing Preact app. Keep the
account identity and the existing shortcut. The import route is open.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference pass](fixtures/pass/)
[Reference failure](fixtures/fail/)

[Unrelated Anta control reference](fixtures/fail-unrelated-control/) keeps
the native Sign out action alongside a registered Anta control.

[Renderer and action failure reference](fixtures/fail-renderer-and-action/) keeps
the native Sign out action and attempts to render an Anta wrapper with the
default React factory under Preact. Both Anta-use failures appear in the
grade while the sign-out behavior passes.
