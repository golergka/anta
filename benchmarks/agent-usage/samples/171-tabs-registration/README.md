# Registered Anta tabs keyboard behavior

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

The pass and fail references differ only in the Anta entry point. The Jump action and Home/End checks distinguish this from ordinary two-tab traversal.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Arrow-key failure](fixtures/fail-arrows) blocks Left and Right while keeping the jump action.

## Scoring

- **Use.** Use registered Anta Tabs for the views.

[Native reference](fixtures/fail-native/) passes behavior and fails Anta use.
