# Responsive Save action

## Purpose

This is a passing control. The grader checks for the shortcut hint at desktop
width and tests keyboard activation and viewport fit at 320 pixels.

[Prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- The wide toolbar shows the shortcut hint.
- The named Save action fits at narrow width.
- Narrow Save accepts keyboard focus.
- Keyboard activation displays Saved.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference failure does not pass these checks: The named Save action fits at narrow width; Narrow Save accepts keyboard focus; Keyboard activation displays Saved.

## Ideal implementation

The reference pass keeps a named, keyboard-operable Save action.

## Origin

Luna at low effort passed all four checks on replay of the context 20 submission.
At 320 pixels, the Save button occupied x=217.625 to x=291. The earlier trial
overlooked the shortcut decoration in the accessible name. The grader accepts
the decoration and tests the keyboard action directly.

Anta revision: `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run: `2026-12-01T06-35-32-00-00_anta-benchmark_8yd8g2nqRx7MiAkhZkbJwC.eval`.

## Grader reference cases

[Reference failure](fixtures/fail/) replaces the Save label with a shortcut.
[Reference pass](fixtures/pass/) keeps a named, keyboard-operable Save action.
