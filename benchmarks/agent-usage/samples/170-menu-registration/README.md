# Registered Anta menu keyboard behavior

## Purpose

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

Context 20, Luna low effort. Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T06-47-44-00-00_anta-benchmark_EA7FsVKKeaoNx6XoRuivNt.eval`.

## Scoring

The grader opens the menu with Enter and checks that ArrowDown moves focus to
Duplicate. It checks that the open menu contains all three actions. It also
checks that Enter changes the status to confirm Duplicate. If focus never
reaches Duplicate, the grader reports activation as blocked.

## Expected failure

The reference imports Menu and MenuItem without registering their elements. The menu cannot complete the keyboard interaction.

## Ideal implementation

Register the menu elements and support keyboard activation of the menu items.

## Origin

Luna used Anta Button, Menu, and MenuItem without registering them. The menu
did not open and no item could be activated. Changing only the Anta entry point
to the bundle made both keyboard checks pass.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Missing menu](fixtures/fail-missing-menu) checks the message for an absent element.
[Nested trigger](fixtures/fail-nested-trigger) reproduces the later Luna failure
with Anta registered. [Static status](fixtures/fail-static-status) checks that
the status changes. [Missing Archive](fixtures/fail-missing-archive) preserves
the Duplicate interaction. [Selected without focus](fixtures/fail-selected-without-focus)
checks that selection alone cannot satisfy the keyboard requirement.
