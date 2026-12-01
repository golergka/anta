# Upload progress detail

The existing upload indicator displays its percentage. The task adds a filename to the indicator while retaining the percentage as the value changes. Anta Progress replaces its default label row when it receives children.

The grader checks the visible filename and percentage, the accessible progress value, and the existing advance action. [Reference failure](fixtures/fail/) adds children but loses the percentage. [Reference pass](fixtures/pass/) renders the percentage alongside the filename.
