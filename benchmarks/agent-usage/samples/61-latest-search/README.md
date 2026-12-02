# Keep the latest search result

## Purpose

Build a project search page from an empty React app. The search field is labeled **Project search**. Simulate two deterministic local responses: a query of `a` returns **Alpha project** after 250 ms; a query of `ab` returns **Beta project** after 25 ms. Type `a` and then immediately replace it with `ab`. Show the newest result, and keep showing **Beta project** after both simulated responses have completed. Do not use a network.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Newest response wins after both deterministic delays.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The slower response for the earlier query overwrites the newer result.

## Ideal implementation

Any local latest-query guard is valid. The task does not require a particular request API.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
