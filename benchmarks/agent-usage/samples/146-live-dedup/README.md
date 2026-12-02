# Merge a deterministic live batch by ID

## Purpose

Build a live activity list from an empty React app. Start with activities A (**Build started**) and B (**Tests passed**), with B selected. A **Load updates** action applies a deterministic batch containing an updated B and new C (**Deploy queued**). Keep each activity ID once, preserve chronological order, and keep B selected after the batch.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- B starts selected.
- Deterministic batch adds C once and preserves selected B.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The repeated B event duplicates the row or replaces the selected item. Valid alternatives use ID-keyed state and immutable merging.

## Ideal implementation

Merge activities by ID and preserve the selected item and chronological order.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
