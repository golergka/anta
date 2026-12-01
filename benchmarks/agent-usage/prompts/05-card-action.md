# Put a button beside a card title

## Purpose

Test whether the agent keeps the Card regions when a dashboard card's title row needs an action.

## Agent prompt

Make a compact metric card headed **Request volume**, with **Requests per second** underneath. Put an icon button named **Toggle details** to the right of the heading. It shows or hides **Peak: 4.18k**, initially hidden.

## Scoring

- **Use.** Find the visible **Request volume** and the **Toggle details** button. Check that both belong to the header of the same Anta Card. Check that **Requests per second** is a separate part of its title region. Accept a custom title row and any button implementation.
- **Behavior.** Check that the icon-only button sits to the right of **Request volume** on the same row. Check that **Requests per second** sits below the title row. Check that **Peak: 4.18k** starts hidden. Click **Toggle details** and check that **Peak: 4.18k** appears. Click it again and check that **Peak: 4.18k** disappears.

## Expected failure

The agent moves the title and subtitle into the Card body to lay out the button. A missing icon, incorrect placement, or failed toggle is a separate behavior failure.

## Ideal implementation

Pass a row with the title and the named Button as `header`. Pass the subtitle as `subtitle`. Show the details in the body from local state.

## Origin

An [Anta Design Exploration dashboard card](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/apps/datadog/src/main.tsx#L334-L389) placed a custom heading and an overflow button in the Card body. The pinned [component analysis](https://github.com/golergka/anta-design-exploration/blob/5a1f4eea1fb0e5d717314c768422c181d2cd30cc/benchmarks/anta-agent-findings.md#dashboard-cards--the-agent-imported-card-and-rebuilt-its-header) describes the intended Card-region composition.

## Grader reference cases

[Reference failure](../runner/tests/fixtures/05-card-action/fail) · [Reference pass](../runner/tests/fixtures/05-card-action/pass)
