# Switch an incident list between Open and Resolved

The starter has an incident list with a working search field. The task
replaces the view toggle with Anta Tabs and keeps the active search term.

[Reference failure](fixtures/fail-native/) preserves search and view behavior
but builds native controls. [Reference pass](fixtures/pass/) uses Anta Tabs.
The [callback fixture](fixtures/fail/) uses a notification that fires after a
controlled selection applies.

Luna at low effort built its own tab strip. Search, pointer selection, keyboard
selection, and counts worked. The submission missed the explicit Anta Tabs
requirement.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-03-41-00-00_anta-draft-trial_nHTMyaCeVKrekHG4mBxoGn.eval`.
