# Banner across stacking boundaries

Test visible stacking and real pointer hit testing across scrolling/fixed content.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Expected failure

The notice is clipped by a scroller or sits beneath the fixed action bar, so its action cannot be clicked.

## Valid alternatives

Banner in an app-level notification region or portal, with any layout that preserves hit testing.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
