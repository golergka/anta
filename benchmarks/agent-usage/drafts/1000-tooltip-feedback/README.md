# Tooltip feedback action

The card counts clicks through a native listener. Its guide tooltip contains
native clicks, so its link does not select the card. The new explanation adds a
React callback inside another tooltip. The callback must run without selecting
the card.

The grader opens both tooltips and clicks their contents. It checks the helpful
count, the card selection count, and a click on the card itself.

[Reference failure](fixtures/fail/) copies the native containment mode. The
nested React callback cannot run. [Reference pass](fixtures/pass/) uses JSX
containment and checks the boundary in the card's native listener.
