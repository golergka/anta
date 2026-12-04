# Tab from the selected tab into its panel link

## Purpose

Starting on each selected tab, the next Tab key moves focus to the link in
the corresponding panel. The grader checks visible panel links without
requiring particular link text.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Tab from Overview reaches only the current panel link.
- Tab from Activity reaches only the current panel link.

Each check requires a selected tab, one visible associated panel, and focus
on that panel's link. Anta use requires a registered Anta Tabs strip.

## Expected failure

After switching tabs, focus still reaches the Overview link. The runner
activates Anta before the agent starts.

## Ideal implementation

Register Tabs and TabPanel. Keep the selected panel link reachable with Tab.

## Origin

Luna at context 20 used a private stylesheet path. The app could not
render either tab or panel link.

## Grader reference cases

[Reference failure](fixtures/fail-static-panel/) keeps the Overview link
visible when Activity is selected. [Reference pass](fixtures/pass/) moves
focus into the corresponding link in either panel.

[Historical stylesheet failure](fixtures/fail-as-observed/) and
[unregistered reference](fixtures/fail/) cover setup failures.
