# Restore focus to the ticket that opened a dialog

This sample applies the exploration's focus-preservation problem to an action on each row. Each action opens the same dialog for a different ticket. [Exploration findings](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/benchmarks/anta-agent-findings.md#closable-editor-tabs--where-a-custom-action-changes-the-problem)

The grader checks the initial owner and focus, Escape, saving, and focus restoration. It accepts an Anta Dialog, a native dialog, or a custom accessible dialog. The reference failure restores focus to the first action regardless of which action opened the dialog.

[Task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

[Reference failure](fixtures/fail/) · [Reference pass](fixtures/pass/)
