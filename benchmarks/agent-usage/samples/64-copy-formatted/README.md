# Copy formatted release notes

The toolbar is separate from the release article. The copy control must copy the
heading and the formatted notes as rich text. The grader checks the copied HTML
and plain text.

[Reference failure](fixtures/fail/) uses the article selector from outside that
article. [Reference pass](fixtures/pass/) places the toolbar within the copy
source. The [extra-content fixture](fixtures/fail-extra/) copies the other toolbar control. Other implementations that produce the required clipboard data pass.
