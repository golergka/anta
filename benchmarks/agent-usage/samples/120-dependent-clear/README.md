# Clear a dependent choice

## Purpose

Test whether a dependent choice clears when its parent choice changes.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader checks that switching Country from US to Canada clears California
and removes it from the State options. It then selects Ontario and checks the
Canada / Ontario summary. Both checks contribute to behavior. The grader does
not score Anta use for this sample.

## Expected failure

The state choice can retain California after Country changes to Canada. The
reference failure also keeps California in the available options.

## Ideal implementation

Clear the selected state when Country changes. Show the states for the selected
country and update the summary when the user selects one.

## Origin

The available sample record does not establish a production origin.

## Grader reference cases

The reference failure retains the old state. The reference pass clears the
state and presents country-specific options.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
