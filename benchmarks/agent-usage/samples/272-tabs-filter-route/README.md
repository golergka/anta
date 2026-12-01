# Keep the Activity route while filtering

The grader selects Activity, checks the route and selected state, and types
a filter. It checks the resulting visible records against those present before
filtering. The filter does not need a URL parameter.

[Reference failure](fixtures/fail/) leaves Anta Tabs unregistered.
[Reference pass](fixtures/pass/) registers them and keeps the filter independent.

Luna at low effort wired the route and filter correctly. The unregistered
Tabs prevented Activity from opening. Changing only the Anta import to the
bundle made the route and filtered list pass.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-25-11-00-00_anta-draft-trial_n9UNT5TQgRqfavM2dZGfdf.eval`.
