# Copy a build reference with repeatable status

## Purpose

Build a small build-details panel from an empty React app. Show the harmless fixed reference **build-2026.01.15** and a **Copy reference** action. Copying must place the exact reference on the clipboard, show an accessible status **Copied build reference**, and remain repeatable without changing the displayed reference.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Copy puts the exact reference on the clipboard.
- Copy shows an accessible repeatable status.
- The second copy keeps the reference and status.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

Displayed text changes, clipboard content is wrong, or status is not accessible/repeatable. Native or custom buttons are valid.

## Ideal implementation

Copy the exact reference and announce the result without changing the displayed reference.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
