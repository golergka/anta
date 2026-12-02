# Preserve selection through filtering

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

Expected failure: filtering clears hidden selection state. Valid alternatives are controlled native or custom checkboxes.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

The [count failure fixture](fixtures/fail-count) preserves both selections
but reports the wrong count.
