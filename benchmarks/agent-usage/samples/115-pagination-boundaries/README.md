# Pagination boundary actions

## Purpose

Build a three-page results view from an empty React app. Show **Page 1**, **Page 2**, or **Page 3** with Previous and Next buttons. Start on Page 1 with Previous unavailable. Activate Next with the keyboard to reach Page 2 and Page 3. On Page 3, Next is unavailable; Previous remains usable.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Page 1 disables Previous.
- Keyboard Next reaches Page 3.
- Page 3 disables Next and keeps Previous usable.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

Boundary actions are not disabled or keyboard activation does not change the page. Valid alternatives are native or Anta buttons.

## Ideal implementation

Disable unavailable boundary actions and support keyboard activation for the remaining actions.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
