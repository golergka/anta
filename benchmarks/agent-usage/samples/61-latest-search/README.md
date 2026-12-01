# Keep the latest search result

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Expected failure

The slower response for the earlier query overwrites the newer result.

## Valid alternatives

Any local latest-query guard is valid. The task does not require a particular request API.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
