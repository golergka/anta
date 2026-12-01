# Open and collapse two FAQ answers

The grader uses pointer and keyboard actions, checks the expanded state of
each answer, and activates Collapse all.

[Reference failure](fixtures/fail/) imports unregistered Expander wrappers.
[Reference pass](fixtures/pass/) registers them.

Luna at low effort used the intended controlled state. Neither disclosure
opened because the elements were unregistered. Changing only the Anta import
to the bundle made all three checks pass.

[Context 20 prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T06-58-32-00-00_anta-benchmark_bUdBeBB7dumxADZBJKn8Ad.eval`.
