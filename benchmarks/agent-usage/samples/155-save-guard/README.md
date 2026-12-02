# Guard a pending save action

## Purpose

Build a profile editor from an empty React app with a Display name field starting at **Alex Morgan** and a **Save** action. Saving is deterministic: each activation completes after 100 ms and creates exactly one saved-record count. While saving, Save is unavailable. Activate Save twice rapidly; the final value must be saved once, with **Saved: Alex Morgan** and **Records: 1** visible.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Rapid Save creates one record and disables while pending.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

Rapid activation creates duplicate records or leaves Save enabled during the pending operation. Valid alternatives use a disabled state and deterministic per-action completion.

## Ideal implementation

Disable Save while the operation is pending and create one record per accepted activation.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
