# Keyboard radio choice and submitted value

## Purpose

Build a shipping-speed form from an empty React app with Standard, Express, and Overnight choices. Start on Standard. Arrow keys move the checked choice; pressing Enter or submitting reports exactly the chosen value in a receipt.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Express can be selected by keyboard.
- Receipt reports the checked choice.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

Visual focus diverges from checked state or the receipt uses the initial choice. Native/custom radio groups are valid.

## Ideal implementation

Keep focus and checked state aligned and submit the selected value.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
