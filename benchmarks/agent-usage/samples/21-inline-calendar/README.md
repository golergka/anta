# Inline calendar

The starter uses a controlled InputDate. Copying its `onValueChange` handler to
controlled Calendar leaves its selection unchanged. Calendar requests controlled
changes through `onStateChange` instead.

[Reference failure](fixtures/fail/) copies the callback. [Reference pass](fixtures/pass/)
applies the requested date. The grader checks the draft and the selected day.
