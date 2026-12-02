# Typeahead focus in a command list

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

Expected failure: typed characters are ignored, matching is not ordered, or repeated prefixes do not cycle. Native/custom listboxes are valid.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

[Direct focus pass](fixtures/pass-focus) uses DOM focus instead of an active descendant.
