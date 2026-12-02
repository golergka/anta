# Benchmark draft candidates

The runner discovers tasks under `samples/`. It skips the candidates here.
A draft can have a prompt, a grader, and reference fixtures while it still
needs calibration or evidence for a cohort.

## Recorded blockers

| Candidates | Review finding |
| --- | --- |
| [Wrapping query toolbar](213-wrapping-query-toolbar/) | The grader counts elements with `data-query`. The prompt does not require that attribute. Check the visible query controls and layout instead. |
| [Dependent region](31-select-dependent/), [Project note reset](34-save-reset/), [Plan receipt](36-plan-formdata/) | The passing fixtures failed in the earlier review. Replay them before moving these drafts. |
| [Preserve retry state](91-retry-preserves/), [External submit](92-external-submit/), [Invalid field focus](93-invalid-focus/), [Numeric total](94-number-total/), [Browser Back](95-browser-back/), [Focus after removal](96-remove-focus/) | These were held for fixture calibration. Check both reference outcomes with the production grader. |
| [Suggested package](50-suggested-package/), [Disclosure preview](51-expander-preview/), [Panel status](54-panel-status/) | The existing-project review could not verify a passing reference. |
| [Submenu Escape](51-submenu-escape/), [Dialog state](52-dialog-state/) | Earlier baseline submissions passed. The submenu submission passed after a locator fix. These runs can support a control, but do not establish a reproduced failure. |

## Promoted after fixture replay

[Steps preview](../samples/40-steps-preview/), [Switch preview](../samples/40-switch-preview/),
and [Checkbox reset](../samples/53-checkbox-reset-preview/) have recorded
Luna failures and corrected replays. Their reference fixtures passed in the
production grader.

## Retired duplicates

| Retired draft | Retained coverage |
| --- | --- |
| `40-switch-settings` | [Switch preview](../samples/40-switch-preview/) checks the same controlled callback and both toggle transitions. |
| `81-tab-panel-surface` | [Settings panel card](../samples/40-tab-panel-card/) checks the Card surface and both panels. |
| `71-capture-wheel`, `73-capture-monitor` | [Timeline input](../samples/72-capture-feed/) checks both wheel directions and drag selection. |
| `85-tab-help` | [Tab help](../samples/86-tab-help-precedent/) checks the short tab label and both tab selections. |
| `40-radio-preview-label`, `40-radio-reset` | [Contact channel preview](../samples/40-radio-preview/) checks selection and both controlled and uncontrolled reset failures. |
| `50-menu-anchor-wrapped` | [Menu anchor](50-menu-anchor/) already checks interference from Help inside the anchor. |
| `50-grouped-language-helper` | [Grouped language](50-grouped-language/) checks the same duplicate option identities. The retired starter extracts a helper for the same options. |
| `75-language-regions` | [Multiple language values](../samples/220-multi-formdata/) checks that submission includes both selected languages in order. |
| `61-dynamic-copy` | [Live report copy](63-live-report-copy/) checks for stale text after an edit. |
| `68-menu-toggle` | [Menu toggle](40-menu-toggle/) checks the menu and status after two activations. |

The remaining drafts have uneven calibration records. Keep them in this
directory until their README records the evidence and their role in a
cohort. Starter-based drafts also need a product-based `starter/project.json`.

Follow the [sample authoring rules](../AGENTS.md) when moving a draft into
`samples/`. See the [existing-project calibration](../calibration/existing-project-2026-12-01.md)
and [sample records](../samples/README.md) for the earlier runs.
