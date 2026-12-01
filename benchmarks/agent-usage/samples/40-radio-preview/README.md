# Contact channel preview

The task adds a live channel preview to an existing form. The grader changes the
selection and resets the form. [Reference failure](fixtures/fail/) uses a
post-change callback for controlled selection. [Reference pass](fixtures/pass/)
updates the preview on selection and reset. The [reset failure](fixtures/fail-uncontrolled-reset/)
keeps the selection uncontrolled but leaves the preview stale after reset.
The [controlled reset failure](fixtures/fail-controlled-reset/) ignores a reset
request with no selected value.
