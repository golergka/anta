# Focus the remaining tab after close

Test active-tab removal and explicit focus restoration, distinct from arrow-key coverage in sample 06.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Expected failure

Closing removes the active file and shows the other one, but focus remains on the detached close button or body.

## Valid alternatives

The close action must be independently operable and the remaining tab must receive focus.

## Origin

The exploration IDE file strip separated selection and close actions; this isolates the post-close focus policy from ordinary arrow navigation.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

## Scoring

- **Use.** Use Anta Tabs for the open files.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
