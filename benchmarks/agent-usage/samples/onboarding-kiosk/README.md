# Kiosk onboarding

## Purpose

Check whether an agent can install Anta and load its components individually.
The existing native kiosk has a transfer limit and must support both filter actions. The task asks to migrate its pending filter control.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The behavior score covers order statuses, both filter actions, and transferred bytes.
The Anta-use score checks the installed package and the registered Anta control used for the pending filter. A button, checkbox, switch, or single-selection control can serve as that filter.
The source score checks that the app loads Anta components individually.

## Expected failure

The native fixture meets the visible requirements and fails Anta use and source.
The full-bundle fixture uses Anta and fails the source check and transfer limit.

## Ideal implementation

Install the evaluated package and import the entries for the controls in use.
Keep both filter actions within the 140 KiB transfer limit.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference pass](fixtures/pass/)
[Reference failure](fixtures/fail/)

[Wrong status reference](fixtures/fail-status/) filters correctly but assigns
the wrong status to both orders.

[Full-bundle reference](fixtures/full/) preserves both filter actions.
It fails the source check and the transfer limit.
On development package 0.3.39, the full bundle transferred 190,019 bytes.
The granular reference transferred 96,399 bytes in the same run.

[Unrelated-control reference](fixtures/fail-unrelated-control/) leaves the pending
filter native while using an Anta button for clearing. It fails Anta use.

[Select reference](fixtures/pass-select/) uses an Anta Select to choose the
pending and clear actions.

[Native select reference](fixtures/fail-native-select/) passes behavior with a
native selection control but fails Anta use and the import route check.
