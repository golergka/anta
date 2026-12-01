# Save a project note and reset it

Add a project Select and note Input to the existing panel. Save must show the
current summary. Reset must restore both controls to their defaults and hide
the summary; saving again must work.

[Agent task and starter](contexts/20/) · [Browser grader](grader.mjs)

The grader checks initial defaults, Save, Reset, and a second Save. It does not
impose extra constraints beyond the requested behavior. Anta or native controls
are valid.

The expected failure resets only one control or leaves a stale saved summary.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
