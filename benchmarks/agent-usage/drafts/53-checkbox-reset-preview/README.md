# Notification reset

The starter has an uncontrolled checked Checkbox and a native form reset. The task adds a live status. The grader checks the status, toggle, and reset.

[Reference failure](fixtures/fail/) controls the checkbox without resetting application state. [Reference pass](fixtures/pass/) restores that state on reset.
[Additional failure](fixtures/fail-onchange/) waits for the applied change before updating the controlled value.
