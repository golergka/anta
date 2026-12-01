# Upload progress

The page has a determinate Anta Progress indicator for preflight. Upload starts
before the application knows the total. The grader checks the initial progress
state and then supplies the total.

[Reference failure](fixtures/fail/) displays a determinate zero while the total
is unknown. [Reference pass](fixtures/pass/) uses the indeterminate state until
the total arrives.
