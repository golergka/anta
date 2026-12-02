# Registered Anta menu keyboard behavior

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

The grader opens the action menu with Enter, moves focus to Duplicate, and
checks the status after activation.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Missing menu](fixtures/fail-missing-menu) checks the message for an absent element.

Luna used Anta Button, Menu, and MenuItem without registering them. The menu
did not open and no item could be activated. Changing only the Anta entry point
to the bundle made both keyboard checks pass.

Context 20, Luna low effort. Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T06-47-44-00-00_anta-benchmark_EA7FsVKKeaoNx6XoRuivNt.eval`.
