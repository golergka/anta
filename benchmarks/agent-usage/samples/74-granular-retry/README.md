# Granular retry button

## Purpose

Add a Retry button that calls the existing upload action with pointer and keyboard input.
Keep the project's per-component imports.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Pointer retries.
- Keyboard retries.

The Anta-use score checks for a registered Anta Button.
The source score checks that the project keeps individual component imports.

## Expected failure

The reference failure loads the Button stylesheet without its browser class.
Pointer input works and keyboard input fails.

## Ideal implementation

Load the Button element entry alongside the existing individual imports.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail/) leaves the Button unregistered.
[Reference pass](fixtures/pass/) loads the Button element entry.
[Full-bundle reference](fixtures/fail-full-bundle/) preserves behavior and Anta use.
It fails the source check.
