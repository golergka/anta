# Inline calendar

The starter uses a controlled InputDate. Copying its `onValueChange` handler to
controlled Calendar leaves its selection unchanged. Calendar requests controlled
changes through `onStateChange` instead.

[Reference failure](fixtures/fail/) copies the callback. [Reference pass](fixtures/pass/)
applies the requested date. The grader checks the draft and the selected day.

In a default-effort run, Luna added a controlled Calendar using `onStateChange`.
The original grader found both the inline Calendar and InputDate's hidden calendar;
replaying the submission with the visible calendar selected passed. In a low-effort
run, Luna used `onValueChange` on the controlled Calendar. Picking June 18 left the
draft and selection on June 10. The reference failure is that submission.
