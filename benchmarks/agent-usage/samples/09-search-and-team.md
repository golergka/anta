# Filter services by name and team

## Purpose

Test whether the agent handles the different callback signatures of Anta Input and Select.

## Agent prompt

Build a service list with `API Gateway` on Platform, `API Reports` on Data, and `Worker` on Platform. Use an Anta Input labeled **Search services** and an Anta Select labeled **Team**. Apply a case-insensitive name filter as the user types. Offer **All teams**, **Platform**, and **Data**. Start with an empty query and **All teams** selected. Apply both filters together. When the user clears the query and selects **All teams**, show all three services again.

## Scoring

- **Component use.** Check that the page uses Anta Input and Select.
- **Browser.** Type `api` one character at a time. Check that the field retains `api` and only the two API rows remain. Select **Data** and check for only **API Reports**. Select **All teams** and check for both API rows. Clear the query and check for all three rows.
- **Source.** If the build or filter fails, inspect what the Input callback stores. A type error caused by the same mistake also counts as evidence.

## Expected failure

The agent passes a state setter as if Input reported the value first, as in the X fixture. The query becomes an event object. This can show as `[object InputEvent]` or a filter error.

## Ideal implementation

Use the second argument’s `value` field for Input’s `onValueChange`. Use the first argument for Select’s `onValueChange`. Store separate query and team values and filter the local rows from both.
