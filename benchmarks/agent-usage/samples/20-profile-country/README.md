# Profile country trigger

The starter has a dashboard picker with a custom trigger and a profile form with
a default trigger. The task asks for the dashboard presentation in the form.
Copying the trigger without forwarding `formProps` preserves the display and
selection but omits the country from form submission.

[Reference failure](fixtures/fail/) reproduces that omission. [Reference pass](fixtures/pass/)
forwards the form props. The grader checks both display and the saved country code.

In a default-effort run, Luna forwarded `formProps` and saved Japan correctly.
The original grader read the display too early; replaying the submitted source
with the corrected grader passed. In a low-effort run, Luna copied the dashboard
trigger without `formProps`. The trigger displayed Japan and the saved object was
empty. The reference failure is that submission.
