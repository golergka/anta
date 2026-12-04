# Open and collapse two FAQ answers

## Purpose

In an empty React app, build two FAQ disclosures: **How billing works** and **How exports work**. Each opens and closes with pointer, Enter, and Space. Add a separate **Collapse all** action that closes both disclosures.

[Context 20 prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader uses pointer and keyboard actions, checks the expanded state of
each answer, and activates Collapse all.

## Expected failure

[Reference failure](fixtures/fail/) imports unregistered Expander wrappers.

## Ideal implementation

The reference pass registers them.

## Origin

Luna at low effort used the intended controlled state. Neither disclosure
opened because the elements were unregistered. Changing only the Anta import
to the bundle made all three checks pass.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T06-58-32-00-00_anta-benchmark_bUdBeBB7dumxADZBJKn8Ad.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) imports unregistered Expander wrappers.
[Reference pass](fixtures/pass/) registers them.
