# Move between message tabs with Home and End

The grader presses End from Inbox and Home from Saved. It checks the
selected tab and its associated visible panel. Tab names may include counts.

[Reference failure](fixtures/fail/) leaves Tabs and TabPanel unregistered.
[Reference pass](fixtures/pass/) registers both and applies key requests.

Luna at low effort supplied all three panels, but the unregistered controls
prevented both keyboard transitions. Changing only the Anta import to the
bundle made both checks pass.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-30-18-00-00_anta-draft-trial_WpWwVozKUaZePYhDU5iEL5.eval`.
