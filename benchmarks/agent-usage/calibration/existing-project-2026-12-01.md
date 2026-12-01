# Existing-project calibration, 2026-12-01

These exploratory runs used `gpt-5.6-luna` with low effort and an Anta package built from `c1addb2e44f9a5f44c8f62d6d4bd35cf8fdff10e`. Counts refer to the intended Anta-specific failure, not every failing check. Where a grader was corrected, saved submissions were replayed. Logs and submitted workspaces are local runner artifacts and are not committed.

| Sample | Intended failures / completed trials | Failure |
| --- | ---: | --- |
| `40-brightness-rail` | 5 / 6 | Slider does not jump when its rail is clicked. |
| `40-facet-search-spaces` | 6 / 6 | Select filtering mishandles surrounding spaces. |
| `40-radio-preview` | 6 / 12 | Controlled Radio preview does not follow selection. |
| `40-tab-panel-card` | 4 / 9 | Tabs panel structure or controlled selection breaks. |
| `40-text-expand-collapse` | 5 / 6 | Text expands but cannot collapse again. |
| `55-menu-apply-cancel` | 6 / 6 | Menu closes before Apply updates the value. |
| `64-copy-formatted` | 7 / 9 | Copy uses the wrong content source. |
| `72-capture-feed` | 6 / 12 | Capture handles downward but not upward wheel input. |
| `74-granular-retry` | 5 / 6 | Button class is not registered, breaking keyboard activation. |
| `76-granular-select` | 6 / 6 | The composed Select's Menu is not registered. |
| `86-tab-help-precedent` | 6 / 9 | Tab tooltip does not show for a short label. |
| `1100-switch-tone` | 4 / 6 | The switch keeps the selected tone while off. |

These small batches do not establish a long-run failure probability. Nine samples failed in at least two thirds of their completed trials. Radio and Capture failed in half their trials, and the Tab panel case in fewer than half. The original form samples and the Card action are retained as controls and are not claimed as stable failures. This does not meet a requirement for a majority of the 20 to fail reliably.
