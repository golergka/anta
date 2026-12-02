# Restore applied filters with browser history

## Purpose

Build a results page from an empty React app with a **Search** field, a **Status** choice with All/Open/Closed, and an **Apply filters** button. Typing or changing Status must not create browser-history entries. Apply must push the current filters into history. Apply one filter set, change and apply another, then use browser Back and Forward to restore each applied filter set and its visible results.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Back and Forward restore applied filter sets.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

History is pushed on every keystroke or Back/Forward changes the URL without restoring results. Query/hash history and equivalent state are valid; only Apply should push.

## Ideal implementation

Push history only on Apply. Restore both filters and results on Back and Forward.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
