# Copy formatted release notes

The toolbar is separate from the release article. The copy control must copy the
heading and the formatted notes as rich text. The grader checks the copied HTML
and plain text.

[Reference failure](fixtures/fail/) uses the article selector from outside that
article. [Reference pass](fixtures/pass/) places the copy control inside the release article. The [extra-content failure](fixtures/fail-extra/) includes the other
toolbar control in the copied content. Other
implementations that produce the required clipboard data pass.
