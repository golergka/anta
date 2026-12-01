# Calendar availability bound

The schedule displays the first available day in US date format. Calendar bounds
use ISO dates. The grader checks an earlier day and selects a permitted day.

[Reference failure](fixtures/fail/) passes the display-formatted date as the
bound. [Reference pass](fixtures/pass/) supplies an ISO bound.
[Additional failure](fixtures/fail-unregistered/) omits the element registration.
