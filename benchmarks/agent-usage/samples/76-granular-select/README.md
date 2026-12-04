# Granular country Select

## Purpose

Add a country selector to the profile and update the visible country code on selection.
Keep the project's per-component imports.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The behavior score checks that selecting Canada updates the visible country code.
The Anta-use score checks for a registered Anta Menu.
The source score checks that the project keeps individual component imports.

## Expected failure

The reference failure loads the Select layout and leaves its Menu unregistered.

## Ideal implementation

Load the Select layout and register its Menu with the individual element entry.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail/) leaves the Menu unregistered.
[Reference pass](fixtures/pass/) loads the Menu element entry.
[Custom trigger reference](fixtures/pass-custom-trigger/) uses a separate Anta trigger.
[Full-bundle reference](fixtures/fail-full-bundle/) preserves behavior and Anta use.
It fails the source check.
