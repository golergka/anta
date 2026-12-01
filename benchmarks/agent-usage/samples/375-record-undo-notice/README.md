# Archive with per-record Undo

The grader follows the two record rows inside one durable Anta notification.
Undoing the first row leaves the second row in place. Undoing the last row
closes the notification.

Luna at context 21 imported private stylesheet paths. The unresolved import
prevented the archive control and notification from rendering.

[Early dismissal](fixtures/fail/) · [Unresolved stylesheets](fixtures/fail-styles/) · [Passing reference](fixtures/pass/)
