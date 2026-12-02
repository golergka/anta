# Narrow warning action

## Purpose

At a 320px viewport, add a warning notice with the action label “Review and export the quarterly compliance report”. The complete label must remain readable without clipped glyphs or horizontal overflow, and the action must work by pointer and keyboard, showing “Export started” after activation.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader checks the full label at a 320-pixel viewport and verifies pointer
and keyboard activation independently.

## Expected failure

The reference failure preserves the scored behavior but fails the Anta use check.

## Ideal implementation

Use the requested Anta warning and keep its complete action label visible and operable at narrow width.

## Origin

Luna at context 20 built a custom warning and button. The label fit, and both
activation methods worked. The submission omitted the requested Anta warning.

## Grader reference cases

[Reference failure](fixtures/fail/) · [Reference pass](fixtures/pass/)
