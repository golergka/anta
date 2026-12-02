# Keep a label action separate from a disclosure

The exploration distinguished an item's main interaction from a separate action beside it. Here, a label action shares a heading with a disclosure. The reference failure lets both actions reach the heading's toggle handler. [Exploration findings](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/benchmarks/anta-agent-findings.md#patterns-of-error)

The behavior checks cover both disclosure states and the label confirmation.

[Task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

[Reference failure](fixtures/fail/) · [Reference pass](fixtures/pass/)

## Scoring

- **Use.** Use Anta Expander for the shipping details.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
