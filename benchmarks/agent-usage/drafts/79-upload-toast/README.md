# Upload notification progress

The upload page stores progress in application state and uses Anta Toaster for a
persistent notification. The notification must show the current percentage.
The grader starts the upload and advances progress twice.

[Reference failure](fixtures/fail/) captures the initial progress in the toast.
[Reference pass](fixtures/pass/) updates the existing toast when progress changes.
