# Notification countdown

The existing Toaster displays a timed update notification. The added countdown
bar must follow the notification timer, including its hover and focus pauses.
The grader measures the bar while the timer runs, pauses, and resumes.

[Reference failure](fixtures/fail/) uses a free-running animation that ignores
the toast pause. [Reference pass](fixtures/pass/) follows the toast timer.
