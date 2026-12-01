# Skip a disabled menu command

This is a passing control. After opening the Anta menu, the grader presses
ArrowDown from Open. It checks that Export is disabled, focus reaches
Delete, and Enter activates Delete.

[Reference failure](fixtures/fail/) imports unregistered menu wrappers.
[Reference pass](fixtures/pass/) registers the same menu and items.

Luna at low effort left Export disabled, moved focus past it, and activated
Delete. A replay checked the actual focused element.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-03-41-00-00_anta-draft-trial_HgckLsxCKxBFmpnY8z7RBC.eval`.
