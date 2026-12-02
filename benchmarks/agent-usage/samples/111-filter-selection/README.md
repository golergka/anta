# Preserve selection through filtering

## Purpose

Build a contacts list from an empty React app with checkboxes for **Ada**, **Ben**, and **Cara**, plus a **Search contacts** field and a selected-count summary. Select Ada and Cara, filter to `Ada`, then clear the filter. Preserve both selections, including the contact that was temporarily hidden.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Ada and Cara can be selected.
- Selections survive filtering and clearing.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

Filtering clears hidden selection state. Valid alternatives are controlled native or custom checkboxes.

## Ideal implementation

Keep selection independent of the current filter so hidden contacts remain selected.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
