# Preserve selection through sorting

## Purpose

Build an invoice table from an empty React app. Show four invoices: Northwind ($420), Alpine ($180), Contoso ($760), and Fabrikam ($310). Each row is selectable and a **Sort by amount** action toggles ascending/descending order. Select Northwind, sort descending, and keep Northwind selected after the rows reorder.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Northwind can be selected.
- Selection follows Northwind after descending sort.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

Selection is stored by row index instead of invoice identity. Valid alternatives are native or custom stable-ID selection controls.

## Ideal implementation

Store selection by invoice identity so sorting does not change the selected invoice. Native and custom controls are valid.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
