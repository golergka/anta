# Build a release-note editor

This experiment covers the event-as-value failure in [09 Feed search](../09-input-and-select/). The task asks for a multiline field and an audience selector. One variant also asks for separate drafts per audience.

[Agent prompt](contexts/5/prompt.md) · [Browser grader](grader.mjs)

The grader types, replaces, and clears the field. It checks the field value,
the preview, and both audience options. Level 6 also checks that switching
audiences restores each draft and its preview. A direct state setter on the
event-first callback reproduces the original error.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

The [single-draft fixture](fixtures/pass-single-draft) passes level 5. The same
implementation [fails the draft-isolation check](fixtures/fail-shared-draft)
in level 6.

In two archived trials, the variants started with a native field and a working Anta Select. Luna read the second callback argument in both. The single-draft version passed all field and preview checks. The per-audience version also preserved separate drafts and restored the right preview when switching audiences in Chromium.

[Single draft](https://golergka-anta-benchmark.static.hf.space/runs/002ddd7fa7267deae48a3ceebd0863de1ea6a1733f60460c10e5a79535731fd4/index.html) · [Per-audience drafts](https://golergka-anta-benchmark.static.hf.space/runs/b3da714161c6a0b39e6bf7269a50ccc4893dfd31151db8037968e6dd637308a1/index.html)
