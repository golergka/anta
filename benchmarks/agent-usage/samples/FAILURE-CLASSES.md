# Failure classes

Identify the change that would fix the failure. Start with the implementation
and the grader evidence. A failed check shows what broke. It can take a replay
or a comparison with a reference implementation to identify why.

| Class | What the agent failed to do | Example |
| --- | --- | --- |
| `component-choice` | Choose a library primitive that fits the requested behavior. | [Two views](01-two-views/) builds a button row in place of the tabs primitive. |
| `package-integration` | Make the chosen library capability available and operational in the host app. | [Name editor](193-autofocus-rerender/) fails to render because it imports a private stylesheet path. |
| `component-contract` | Preserve the guarantees of an available primitive through its public interface and supported composition. | [Card heading](04-card-regions/) recreates the heading in the body instead of using the Card's public regions. |

Record app-owned behavior separately. The app can fail to implement its own
state, layout, or interaction policy even when it uses the library correctly.
Some samples accept a native or custom implementation and only check this
app behavior. [Calendar navigation](151-calendar-keyboard/) is one example.

Keyboard behavior illustrates the difference. Replacing a suitable primitive
can discard its built-in keyboard behavior. A component that never starts
cannot respond to keys. An app can also fail to manage focus after deleting a
row. Use the implementation to distinguish these cases. If the evidence does
not establish why a submission failed, leave the cause unknown.

## Classify a sample

The [catalog](failure-classes.json) lists the library failures each sample
can expose and whether it also tests app-owned behavior. It describes the
grader's coverage across prompt variants, including controls. It does not
attribute an individual run. The [controlled editor](181-controlled-dialog-request/)
can expose an unavailable primitive or a wrong state callback. Its fixtures
show the two causes independently.

Add a class only when a check, fixture, or replay can distinguish that cause.
When a class does not apply, leave it out. Use an empty class list for a sample
that tests only application behavior. Record any new attribution evidence
with the fixture or run.

## Find samples in Inspect

Open a sample's **Metadata** tab for `failure_classes` and
`application_behavior`. Use the sample's scoring and submission evidence
to investigate the result. These fields use
[Inspect sample metadata](https://inspect.aisi.org.uk/datasets.html#typed-metadata).

Pass `-T failure_class=<class>` to select a library failure class within a cohort.
Use commas to select samples that cover all listed classes.
See the [runner command](../runner/README.md#filter-by-failure-class).
