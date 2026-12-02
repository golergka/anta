# Navigate a calendar across disabled weekends

## Purpose

Build an inline January 2026 calendar from an empty React app. Start with Friday January 2 selected and focused. Weekends are disabled. ArrowRight from January 2 must skip disabled Saturday and Sunday and focus Monday January 5; Enter commits January 5 and updates **Selected: January 5, 2026**. Keep the calendar visible and accessible.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- January 2 starts selected and weekends are disabled.
- ArrowRight skips the weekend and Enter commits January 5.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

Focus lands on disabled weekend dates or Enter commits the previous date. Native/custom accessible calendar grids are valid.

## Ideal implementation

Skip disabled dates during keyboard navigation and commit the focused enabled date.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
