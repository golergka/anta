# Archive with per-record Undo

## Purpose

Add an Archive selected action to the records page. It should show one durable notification containing two records, “Alpha report” and “Beta report”, each with its own Undo action. Undoing Alpha must remove only Alpha from the notification while Beta remains visible and independently undoable; then Undo Beta removes the remaining record.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader follows the two record rows inside one durable Anta notification.
Undoing the first row leaves the second row in place. Undoing the last row
closes the notification.

## Expected failure

The reference dismisses the entire notification when either record is undone. The other record disappears too.

## Ideal implementation

Remove only the selected record on Undo. Dismiss the notification after the last record is removed.

## Origin

Luna at context 21 imported private stylesheet paths. The unresolved import
prevented the archive control and notification from rendering.

## Grader reference cases

[Reference failure](fixtures/fail/) · [Unresolved stylesheets](fixtures/fail-styles/) · [Reference pass](fixtures/pass/)

The [native fixture](fixtures/fail-native-use/) verifies behavior independently of Anta use.
