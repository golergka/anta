# Copy the current result summary

## Purpose

Add a Copy summary action to a result card. After the result is refreshed, copy the current heading, status, and formatted explanation—not the initial result and not the card's action labels. Verify the copied rich text and plain text represent the refreshed result.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader reads plain text and rich HTML from the clipboard after **Refresh
result**. It checks that the clipboard includes only the current report
content and preserves the requested formatting.

## Expected failure

The reference places the copy control in a container that excludes the current result. The copied content does not contain the summary.

## Ideal implementation

Copy the current summary content after the result changes.

## Origin

Luna at context 21 left the clipboard empty. The app imported Card and
ButtonCopy without registering them. Registering the components alone left
the clipboard empty in the browser replay.

## Grader reference cases

[Reference failure](fixtures/fail/) · [Empty clipboard](fixtures/fail-unregistered/) · [Reference pass](fixtures/pass/)
