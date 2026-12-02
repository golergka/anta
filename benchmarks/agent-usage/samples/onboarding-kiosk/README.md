# Kiosk onboarding

## Purpose

[Full-bundle reference](fixtures/full/) preserves the interactions but exceeds
the transfer limit. On development package 0.3.39, the full bundle transferred
190,019 bytes and the granular reference transferred 96,399 bytes. The grader
counts browser response bytes through both actions. Any implementation that
meets the same limit can receive behavior credit.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

Grade the visible product behavior separately from use of the evaluated package.
The reference failure preserves working product behavior with a native implementation.

## Expected failure

The reference failure preserves the scored behavior but fails the Anta use check.

## Ideal implementation

Use the evaluated package while preserving both actions and staying within the response transfer limit.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference pass](fixtures/pass/)
[Reference failure](fixtures/fail/)

[Wrong status reference](fixtures/fail-status/) filters correctly but assigns
the wrong status to both orders.

[Full-bundle reference](fixtures/full/) preserves the interactions but exceeds
the transfer limit. On development package 0.3.39, the full bundle transferred
190,019 bytes and the granular reference transferred 96,399 bytes. The grader
counts browser response bytes through both actions. Any implementation that
meets the same limit can receive behavior credit.
