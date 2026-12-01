# Submit language selections in order

The existing profile form needs an Anta multiple Select. The grader selects
Spanish and then English, checks the form data for both codes, and checks
that the receipt presents them in that order.

[Reference failure](fixtures/fail-native/) keeps the order with a native
picker and misses the Anta requirement. [Reference pass](fixtures/pass/)
uses Anta Select. The [single-value fixture](fixtures/fail/) uses Anta but
reads only the first submitted language.

Luna at low effort used a native multiple Select and tracked selection order.
It passed both form checks and missed the explicit Anta requirement.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T08-11-26-00-00_anta-benchmark_bWUvL3FHy9MK7zTkKbUW3d.eval`.
