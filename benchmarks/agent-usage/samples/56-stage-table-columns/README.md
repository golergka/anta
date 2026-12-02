# Apply pending column changes together

## Purpose

Test whether pending column choices remain separate from applied table columns.

[Task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader checks the displayed headers while the user changes options. It checks Apply and Cancel on separate visits. Anta Menu and an accessible group of checkboxes can both earn full credit.

## Expected failure

The reference failure does not pass these checks: Changing options leaves the table unchanged before Apply.

## Ideal implementation

Keep pending choices separate from displayed columns until Apply. Cancel discards pending changes.

## Origin

This sample applies the exploration's independent-action problem to a menu with multiple choices. The reference failure uses pending choices to render the table while the options are still open. Apply and Cancel still work. [Exploration findings](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/benchmarks/anta-agent-findings.md#patterns-of-error)

## Grader reference cases

[Reference failure](fixtures/fail/) · [Reference pass](fixtures/pass/)
