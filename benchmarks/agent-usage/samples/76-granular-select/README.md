# Granular country Select

## Purpose

Add a country selector to the profile with United States and Canada options. Selecting Canada must update the existing country code to ca. Keep the project's per-component imports.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Selection updates country.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

[Reference failure](fixtures/fail/) loads the Select layout
entry without its menu element.

## Ideal implementation

The reference pass loads both.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

The profile loads Anta elements separately. The task adds a Select and updates
the country code. [Reference failure](fixtures/fail/) loads the Select layout
entry without its menu element. [Reference pass](fixtures/pass/) loads both.
