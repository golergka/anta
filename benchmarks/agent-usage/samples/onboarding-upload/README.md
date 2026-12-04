# Upload retry

## Purpose

Check whether an agent can install Anta and use its full bundle to replace the retry control in an existing upload screen.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- File and progress.
- Initial upload failed.
- Pointer retries upload.
- Keyboard retries upload.

The Anta-use score checks the installed package and a registered Anta retry button.
The source score checks that the app loads the full JavaScript bundle and its stylesheet.

## Expected failure

The native fixture preserves the behavior and fails Anta use and source.
The granular fixture preserves the behavior and Anta use and fails only source.

## Ideal implementation

Install the evaluated package and load its full JavaScript bundle and stylesheet.
Support pointer and keyboard retries.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference pass](fixtures/pass/)
[Reference failure](fixtures/fail/)

[Text progress reference](fixtures/pass-percent/) reports progress as a visible
percentage.

[Completion wording reference](fixtures/pass-completed/) reports completion as
“Completed.”

[Granular reference](fixtures/fail-granular/) preserves behavior and Anta use.
It fails the full-bundle source check.

[Unrelated-control reference](fixtures/fail-unrelated-control/) keeps Retry native
and adds a separate Anta button. It fails Anta use.
