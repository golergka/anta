# Persistent alert

The project uses Anta Toaster for temporary status notifications. The requested
alert must stay visible until the user closes it. A duration of zero uses the
default timeout. An infinite duration keeps the notification visible.

The grader opens and closes the alert, then reopens it and waits beyond the default timeout.
[Reference failure](fixtures/fail/) sets duration to zero. [Reference pass](fixtures/pass/)
sets an infinite duration. Other persistent, dismissible solutions are valid.
