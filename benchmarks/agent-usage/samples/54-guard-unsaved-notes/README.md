# Preserve an unsaved note during a close request

The exploration found cases where the application had to separate a state-change request from the resulting state. This sample applies that decision to an editable disclosure. The reference failure saves the draft when the user chooses Discard. [Exploration findings](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/benchmarks/anta-agent-findings.md#patterns-of-error)

The grader checks clean closure, the pending choice, and the state after each choice. Anta Expander and accessible custom disclosures can both earn full credit.

[Task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

[Reference failure](fixtures/fail/) · [Reference pass](fixtures/pass/)
