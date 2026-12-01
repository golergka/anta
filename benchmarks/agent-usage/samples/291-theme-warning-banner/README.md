# Subscription warning in light and dark themes

The grader measures contrast for the message, supporting text, and action in
each theme. Luna at context 21 rendered readable text in both themes but did
not register the required Anta Banner. Changing only its component import to
the bundle passed the usage check.

[Contrast failure](fixtures/fail/) · [Unregistered Banner](fixtures/fail-unregistered/) · [Passing reference](fixtures/pass/)
