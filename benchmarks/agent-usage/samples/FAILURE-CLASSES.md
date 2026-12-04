# Failure classes

Identify the change that would fix the failure. Start with the implementation
and the grader evidence. A failed check shows what broke. It can take a replay
or a comparison with a reference implementation to identify why.

| Class | What the agent failed to do | Example |
| --- | --- | --- |
| `component-choice` | Choose a library primitive that fits the requested behavior. | [Two views](01-two-views/) builds a button row in place of the tabs primitive. |
| `onboarding` | Install Anta when needed and make its components operational through the correct imports, styles, and registration. | [Upload](onboarding-upload/) tests installation and bundle setup. [Menu](170-menu-registration/) tests registration with Anta already installed. |
| `component-contract` | Preserve the guarantees of an available primitive through its public interface and supported composition. | [Card heading](04-card-regions/) recreates the heading in the body instead of using the Card's public regions. |

Record app-owned behavior separately. The app can fail to implement its own
state, layout, or interaction policy even when it uses the library correctly.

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

The catalog also supplies the setup policy. For current runs, the controlled
editor starts with Anta activated so that the agent can reach the state
interaction. See [Set up Anta for the task](../AGENTS.md#set-up-anta-for-the-task).

The onboarding failure class covers setup mistakes in any cohort. The
`onboarding` cohort selects the samples that start without Anta installed.

Add a class only when a check, fixture, or replay can distinguish that cause.
When a class does not apply, leave it out. Record new attribution evidence
with the fixture or run. Each sample must check Anta use.

## Find samples in Inspect

In a published run, open **Samples → Browse by failure class**.
Each group lists samples that can test that failure class.
A sample can appear in more than one group.

Open a sample's **Info → Metadata** section for `failure_classes`,
`application_behavior`, and `anta_setup`. Use its score and submitted code
to investigate the result. These fields use
[Inspect sample metadata](https://inspect.aisi.org.uk/datasets.html#typed-metadata).

Pass `-T failure_class=<class>` to select a library failure class within a cohort.
Use commas to select samples that cover all listed classes.
See the [runner command](../runner/README.md#filter-by-failure-class).
