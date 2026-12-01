# Settings panel card

The task adds the existing card treatment to tab content. The grader checks the
card surface and both tab panels. [Reference failure](fixtures/fail/) wraps the
panels under a different parent from the strip. [Reference pass](fixtures/pass/)
places the card treatment inside each panel.
The [panel class pass](fixtures/pass-panel-class/) applies the same treatment
directly to each panel.
The [controlled selection failure](fixtures/fail-controlled/) uses a post-change
callback to control the tab strip.
