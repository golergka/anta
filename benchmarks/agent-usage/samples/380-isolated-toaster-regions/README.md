# Separate activity and settings notices

## Purpose

The activity panel already has an “Activity synced” notification. Add a settings panel with its own “Save settings” action and a separate “Settings saved” notification region. Saving settings must show the new notice only in the settings region; the activity notice must remain. Dismissing “Settings saved” must not dismiss “Activity synced”.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Only the activity notice is initially present.
- Save adds only settings notice.
- Settings dismissal preserves activity.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference assigns both notification regions the same toaster store. The stores are not independent.

## Ideal implementation

Use separate toaster stores for activity and settings notices.

## Origin

Luna used separate Anta toaster stores for Activity and Settings. Saving
added only the Settings notice. Dismissing that notice left the Activity
notice visible. This existing-project control uses the default context.

## Grader reference cases

[Reference failure](fixtures/fail/) · [Reference pass](fixtures/pass/)

The [native fixture](fixtures/fail-native-use/) verifies behavior independently of Anta use.
