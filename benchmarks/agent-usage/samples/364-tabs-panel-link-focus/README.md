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

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The full failure fixture imports Tabs and TabPanel without registering their elements. The tab-to-panel focus path cannot complete.

## Ideal implementation

Register Tabs and TabPanel. Keep the selected panel link reachable with Tab.

## Origin

Luna at context 20 used a private stylesheet path. The app could not
render either tab or panel link.

## Grader reference cases

[Reference failure](fixtures/fail-as-observed/) · [Full failure](fixtures/fail/) · [Reference pass](fixtures/pass/)
