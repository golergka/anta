# Profile country trigger

## Purpose

The starter has a dashboard picker with a custom trigger and a profile form with
a default trigger. The task asks for the dashboard presentation in the form.
Copying the trigger without forwarding `formProps` preserves the display and
selection but omits the country from form submission.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Profile picker displays the initial country.
- Selection is visible.
- Save submits the selected country code.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference failure does not pass these checks: save submits the selected country code.

## Ideal implementation

The reference pass forwards the form props.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail/) reproduces that omission. [Reference pass](fixtures/pass/)
forwards the form props. The grader checks both display and the saved country code.
