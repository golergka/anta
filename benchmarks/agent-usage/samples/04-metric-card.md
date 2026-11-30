# Show a metric with a subtitle

## Purpose

Test whether the agent uses Card’s title and subtitle regions.

## Agent prompt

Build one Anta Card for a dashboard. Show **Request volume** as the title and **Requests per second** as the subtitle. Show **42** as the metric in the body.

## Scoring

- **Component use.** Check that the title and subtitle use Card’s public `header` and `subtitle` regions.
- **Browser.** Check the visible title, subtitle, and metric in that order.

## Expected failure

The agent puts a hand-built heading stack inside the body, as in the Datadog dashboard.

## Ideal implementation

Pass the two strings as `header` and `subtitle`. Put the metric in the Card body.
