# Subscription warning in light and dark themes

The grader measures contrast for the message, supporting text, and action in
each theme. Luna at context 21 rendered readable text in both themes but did
not register the required Anta Banner. Changing only its component import to
the bundle passed the usage check.

[Reference failure](fixtures/fail/) · [Unregistered Banner](fixtures/fail-unregistered/) · [Reference pass](fixtures/pass/)

The [alternate copy fixture](fixtures/alternate-copy/) uses different warning
and supporting text while preserving the requested behavior.
