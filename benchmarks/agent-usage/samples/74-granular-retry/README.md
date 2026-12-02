# Granular retry button

## Purpose

Add a Retry button to the upload panel. It should call the existing retry action with mouse and keyboard. Keep the project's per-component imports.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Pointer retries.
- Keyboard retries.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference failure does not pass these checks: keyboard retries.

## Ideal implementation

The reference pass loads the Button element entry.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

The project loads each component's styles separately. The task adds an
interactive Button and keeps that import pattern. [Reference failure](fixtures/fail/)
loads the Button styles without its browser class. [Reference pass](fixtures/pass/)
loads the Button element entry.
