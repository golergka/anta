# Report breadcrumb limit

The existing project trail has three entries and uses Anta Breadcrumbs. The new
report trail has five entries and allows at most three visible controls, including
More. The grader counts controls and checks every path destination.

[Reference failure](fixtures/fail/) sets `maxItems` to three, which excludes More
from that count. [Reference pass](fixtures/pass/) leaves room for More.
