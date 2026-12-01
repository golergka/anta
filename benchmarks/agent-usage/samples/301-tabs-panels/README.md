# Reveal only the selected report panel

The grader selects Activity and then Overview by pointer. Each selection
must expose exactly one panel associated with that tab.

[Reference failure](fixtures/fail/) leaves the tab and panel elements
unregistered. [Reference pass](fixtures/pass/) registers both.

Luna at low effort supplied both panels and owned selection state, but
neither pointer action selected and revealed its panel. Changing only
the Anta import to the bundle made both transitions work.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-37-33-00-00_anta-draft-trial_DCFgQz5GN9rAiZ8jPmZfc6.eval`.
