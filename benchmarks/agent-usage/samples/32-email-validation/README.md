# Validate an email field on blur

Add an email field with accessible inline validation. The typed value must stay
in the field, an error appears after blur for malformed text, and a valid
correction clears the error.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

The grader checks blur timing, accessible error text, value preservation, and
clearing after correction. Registered Anta Input and native inputs are both
valid.

The expected failure validates the event object or replaces the input value
with the error message. No particular validation library or callback spelling
is required.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Description pass](fixtures/pass-described) associates the visible error with the field through `aria-describedby`.
