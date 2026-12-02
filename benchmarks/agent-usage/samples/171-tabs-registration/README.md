# Registered Anta tabs keyboard behavior

## Purpose

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

The pass and fail references differ only in the Anta entry point. The Jump action and Home/End checks distinguish this from ordinary two-tab traversal.

## Scoring

- **Use.** Use registered Anta Tabs for the views.

The grader records these behavior checks:

- Jump action selects Activity.
- Home and End traverse to Overview and Settings.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference imports Tabs without registering the element. Its tab keyboard interaction is unavailable.

## Ideal implementation

Register Tabs and handle the requested selection and keyboard navigation.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Arrow-key failure](fixtures/fail-arrows) blocks Left and Right while keeping the jump action.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
