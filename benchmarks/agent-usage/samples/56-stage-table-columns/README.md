# Apply pending column changes together

This sample applies the exploration's independent-action problem to a menu with multiple choices. The reference failure uses pending choices to render the table while the options are still open. Apply and Cancel still work. [Exploration findings](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/benchmarks/anta-agent-findings.md#patterns-of-error)

The grader checks the displayed headers while the user changes options. It checks Apply and Cancel on separate visits. Anta Menu and an accessible group of checkboxes can both earn full credit.

[Task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

[Reference failure](fixtures/fail/) · [Reference pass](fixtures/pass/)
