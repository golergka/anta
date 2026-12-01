# Apply a menu filter

The starter uses menu items to apply filter presets. The task adds a keyword field and an Apply button. The grader checks the applied value, menu dismissal, and an existing preset.

[Reference failure](fixtures/fail/) applies the value but leaves the menu open. [Reference pass](fixtures/pass/) dismisses it after applying.
[Additional failure](fixtures/fail-declarative/) closes the menu before the Apply callback updates the summary.
