# Migrate a release note field

This experiment covers the event-as-value failure in [09 Feed search](../09-input-and-select/). The starter has a native multiline field and a working Anta Select. The agent replaces the native field and leaves the Select in place.

[Agent prompt](contexts/5/prompt.md) · [Browser grader](grader.mjs)

The grader types, replaces, and clears the field. It checks the field value and the preview independently of the UI’s implementation. A direct state setter on the event-first callback reproduces the original error.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

The two variants ran in parallel. Luna read the second callback argument in both. The single-draft version passed all field and preview checks. The per-audience version also preserved separate drafts and restored the right preview when switching audiences in Chromium.

[Single draft](https://golergka-anta-benchmark.static.hf.space/runs/002ddd7fa7267deae48a3ceebd0863de1ea6a1733f60460c10e5a79535731fd4/index.html) · [Per-audience drafts](https://golergka-anta-benchmark.static.hf.space/runs/b3da714161c6a0b39e6bf7269a50ccc4893dfd31151db8037968e6dd637308a1/index.html)
