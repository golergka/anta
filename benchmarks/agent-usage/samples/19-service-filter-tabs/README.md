# Filter a list with two service views

## Purpose

The exploration dashboard used two buttons to filter its service table. The
buttons carried a visual selection style but exposed no selected state or arrow
key navigation. The Needs attention button displayed a count beside its label.
[Original controls](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/datadog/src/main.tsx#L404-L424)

The task asks for service rows and search. The search text and selected
view both filter the rows. The count covers all services that need attention.
[Original filter](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/datadog/src/main.tsx#L117-L124)

[Task](contexts/9/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader checks the count, row filtering, selected state, and arrow key
navigation. It accepts rich and plain-text labels. A custom control can earn
full behavior credit. Registered Anta Tabs earn Anta use credit.
The arrow-key checks exercise the Tabs keyboard contract: focus and selection
move together between enabled tabs.

## Expected failure

The reference failure does not pass these checks: The choice exposes which view is selected; Right arrow moves focus and switches to Needs attention; Left arrow moves focus and switches to All services.

## Ideal implementation

Use registered Anta Tabs and keep the selected view, count, search, and keyboard navigation in sync.

## Origin

### Archived Luna trial

These trials supplied the service rows and search.

Luna used the JSX-only entry for Tabs and Input. It loaded the bundle
stylesheet and supplied a valid Tabs selection callback. It did not register
the elements. The Tabs labels and count appeared, but the browser could not
switch views or receive search input.

The run earned two of nine behavior checks. It reproduced the missing
selection state and arrow navigation. Pointer selection also failed.
A replay that changed only the import passed all nine checks. A second fresh
Luna run registered its controls and also passed every check.
The second failure fixture keeps native search to isolate Tabs registration.
[Unregistered Tabs reference](fixtures/fail-unregistered)

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

The run earned two of nine behavior checks. It reproduced the missing
selection state and arrow navigation. Pointer selection also failed.
A replay that changed only the import passed all nine checks. A second fresh
Luna run registered its controls and also passed every check.
The second failure fixture keeps native search to isolate Tabs registration.
[Unregistered Tabs reference](fixtures/fail-unregistered)
