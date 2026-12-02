# Submit language selections in order

## Purpose

The existing profile form needs an Anta multiple Select. The grader selects
Spanish and then English, checks the form data for both codes, and checks
that the receipt presents them in that order.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- The picker accepts two choices.
- The receipt shows both codes in selection order.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

[Reference failure](fixtures/fail-native/) keeps the order with a native
picker and misses the Anta requirement.

## Ideal implementation

The reference pass uses Anta Select.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail-native/) keeps the order with a native
picker and misses the Anta requirement. [Reference pass](fixtures/pass/)
uses Anta Select. The [single-value fixture](fixtures/fail/) uses Anta but
reads only the first submitted language.

The [native fixture](fixtures/fail-native-use/) verifies behavior independently of Anta use.
