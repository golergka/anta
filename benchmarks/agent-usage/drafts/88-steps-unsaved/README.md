# Unsaved step guard

The page tracks the selected Anta Steps value after changes. The task blocks a
step change while the note has unsaved edits. The grader checks an allowed change,
a blocked change, and another allowed change after saving.

[Reference failure](fixtures/fail/) tries to cancel the after-change notification.
[Reference pass](fixtures/pass/) cancels the selection request before it applies.
