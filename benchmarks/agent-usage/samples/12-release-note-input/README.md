# Migrate a release note field

This experiment covers the event-as-value failure in [09 Feed search](../09-input-and-select/). The starter has a native multiline field and a working Anta Select. The agent replaces the native field and leaves the Select in place.

[Agent prompt](contexts/5/prompt.md) · [Browser grader](grader.mjs)

The grader types, replaces, and clears the field. It checks the field value and the preview independently of the UI’s implementation. A direct state setter on the event-first callback reproduces the original error.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
