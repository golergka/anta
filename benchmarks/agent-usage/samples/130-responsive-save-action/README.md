# Responsive Save action

This is a passing control. The grader checks for the shortcut hint at desktop
width and tests keyboard activation and viewport fit at 320 pixels.

[Reference failure](fixtures/fail/) replaces the Save label with a shortcut.
[Reference pass](fixtures/pass/) keeps a named, keyboard-operable Save action.

Luna at low effort passed all four checks on replay of the context 20 submission.
At 320 pixels, the Save button occupied x=217.625 to x=291. The earlier trial
overlooked the shortcut decoration in the accessible name. The grader accepts
the decoration and tests the keyboard action directly.

[Prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

Anta revision: `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run: `2026-12-01T06-35-32-00-00_anta-benchmark_8yd8g2nqRx7MiAkhZkbJwC.eval`.
