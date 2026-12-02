# Refresh a service incident Card

The incident list scrolls independently. The grader scrolls it to the end
and verifies that Refresh remains reachable. It then activates Refresh and
waits for the visible last-refreshed value to change.

[Reference failure](fixtures/fail/) always leaves the timestamp at Just now.
[Reference pass](fixtures/pass/) changes the timestamp and preserves the
same scrolling body.

Luna at low effort kept Refresh reachable after scrolling. Its handler set
the last-refreshed value to the initial value again, so the timestamp never
changed. The replay passed the scroll check and failed the timestamp check.

Anta revision `838ba990465cd85c7b7ef3b785f59c57c4274f9e`.
Inspect run `2026-12-01T06-44-37-00-00_anta-benchmark_S5Rq4Q5caQ9gMP2DMw3GQq.eval`.

## Scoring

- **Use.** Use Anta Card for the service health panel.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
