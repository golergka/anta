# Navigate an inline listbox

## Purpose

Build an inline region selector from an empty React app. Show an always-visible listbox named **Deployment region** with five options in order: North, East, Central, West, South. Central is disabled. Start on North. ArrowRight and ArrowLeft move focus and selection while skipping disabled Central; Home goes to North and End goes to South. Enter commits the focused option and updates a line reading **Region: <name>**. Use an inline listbox, not a dropdown that hides the options.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- All five inline options are visible and Central is disabled.
- ArrowRight skips Central.
- Home and End reach enabled boundaries.
- Enter commits the focused option.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The disabled middle option receives focus, or Home/End and Enter do not implement the requested listbox behavior.

## Ideal implementation

Native or custom inline listboxes are valid when the options remain visible and the keyboard behavior matches.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
