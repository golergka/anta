# Merge a deterministic live batch by ID

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

Expected failure: the repeated B event duplicates the row or replaces the selected item. Valid alternatives use ID-keyed state and immutable merging.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Order failure](fixtures/fail-order) keeps one selected B but reverses the batch order.
