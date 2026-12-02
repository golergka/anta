# Failure classes

A class describes a mistake that a sample is designed to expose. Each sample
can have several classes. For example, [two views](01-two-views/) checks
component choice and keyboard behavior. [Invoice terms](233-invoice-terms-select/)
checks element registration and form submission.

A passing control also has classes. Its classes say what it exercises.
Read the score and grader evidence to learn what happened in a submission.
The class applies to the sample across its prompt variants.

| Class | Mistake the sample covers |
| --- | --- |
| `package-setup` | Skip installing the evaluated package or integrate it incorrectly into the host app. |
| `public-imports` | Import a private or unsupported package entry or stylesheet. |
| `registration` | Load a wrapper or styles without registering the elements needed at runtime. |
| `component-choice` | Rebuild an available Anta control or use a different control where the benchmark requires Anta. |
| `composition` | Use the wrong region, nesting, trigger, or association between controls. |
| `styling` | Guess an unsupported tone or lose the requested visual state or contrast. |
| `layout` | Break wrapping, alignment, viewport fit, or stacking. |
| `empty-layout-markup` | Add empty app elements as spacers or decoration. |
| `callback-contract` | Read the wrong callback argument or handle an event at the wrong phase. |
| `state` | Lose, share, or fail to apply state such as selections, drafts, or reset values. |
| `form-integration` | Submit the wrong value, omit a field, or mishandle native validation, submission, or reset. |
| `keyboard-focus` | Omit key handling, move focus incorrectly, or fail to restore it. |
| `accessibility` | Omit or misreport a role, name, description, announcement, or exposed state. |
| `action-isolation` | Route an interaction to the wrong action or let it trigger another action. |
| `route-history` | Fail to synchronize URL, history, and visible state. |
| `clipboard` | Copy stale, incomplete, or incorrectly scoped content or formats. |
| `async-lifecycle` | Mishandle a pending operation, timer, retry, or out-of-order result. |
| `pointer-gestures` | Mishandle a wheel, drag, or click on a control track. |

The [class catalog](failure-classes.json) maps runnable sample IDs to the
classes. Add a class only when the grader or a reference fixture exercises
it. Choose the smallest set that explains the intended tests. For example,
ordinary button clicks alone do not qualify a sample for `pointer-gestures`.

## Find samples in Inspect

Open a sample and look for `failure_classes` in its Metadata tab. Use
`samples_df()` with a metadata column to analyze the same labels across logs.
Inspect stores run tags on the whole evaluation. Sample labels use
[Inspect sample metadata](https://inspect.aisi.org.uk/datasets.html#typed-metadata).

Pass `-T failure_class=<class>` to select a class within the current cohort.
A comma-separated list selects samples that have all requested classes.
See the [runner command](../runner/README.md#filter-by-failure-class).
