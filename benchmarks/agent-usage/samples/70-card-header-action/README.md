# Card header action

## Purpose

The task adds an action to an existing Card header. The title and subtitle stay
in the title region. The action works and fits at narrow widths.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Report opens.
- Header fits at narrow width.

Anta use requires an Anta Card. Its title region contains the title and subtitle. Its header contains the View report action.

## Expected failure

The reference failure preserves the scored behavior but fails the Anta use check.

## Ideal implementation

Keep the action in the Card header and preserve the title and subtitle in the title region.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail/) · [Reference pass](fixtures/pass/)
