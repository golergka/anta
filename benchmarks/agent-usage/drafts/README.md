# Benchmark draft candidates

The runner discovers tasks under `samples/`. It skips all candidates in this
directory. Each of the 69 drafts has a prompt, a grader, and pass and failure
fixtures. Those files alone do not show that the grader is correct or that the
task reproduces a failure.

## Recorded blockers

| Candidates | Review finding |
| --- | --- |
| [Wrapping query toolbar](213-wrapping-query-toolbar/) | The grader counts elements with `data-query`. The prompt does not require that attribute. Check the visible query controls and layout instead. |
| [Dependent region](31-select-dependent/), [Project note reset](34-save-reset/), [Plan receipt](36-plan-formdata/) | The passing fixtures failed in the earlier review. Replay them before moving these drafts. |
| [Preserve retry state](91-retry-preserves/), [External submit](92-external-submit/), [Invalid field focus](93-invalid-focus/), [Numeric total](94-number-total/), [Browser Back](95-browser-back/), [Focus after removal](96-remove-focus/) | These were held for fixture calibration. Check both reference outcomes with the production grader. |
| [Suggested package](50-suggested-package/), [Disclosure preview](51-expander-preview/), [Panel status](54-panel-status/) | The existing-project review could not verify a passing reference. |
| [Submenu Escape](51-submenu-escape/), [Dialog state](52-dialog-state/) | Earlier baseline submissions passed. The submenu submission passed after a locator fix. These runs can support a control, but do not establish a reproduced failure. |
| [Steps preview](40-steps-preview/), [Switch preview](40-switch-preview/), [Checkbox reset](53-checkbox-reset-preview/) | These have recorded Luna failures and corrected replays. They are candidates to review first. Add starter project metadata and verify the current reference fixtures. |

Several drafts have the same prompt as a runnable sample with a different
starter. Examples include [tab help](85-tab-help/) and [timeline wheel
input](71-capture-wheel/). Compare the starter and the failure evidence
before adding a second case for the same task.

The remaining drafts have uneven calibration records. Keep them in this
directory until their README records the evidence and their role in a
cohort. Starter-based drafts also need a product-based `starter/project.json`.

Follow the [sample authoring rules](../AGENTS.md) when moving a draft into
`samples/`. See the [existing-project calibration](../calibration/existing-project-2026-12-01.md)
and [sample records](../samples/README.md) for the earlier runs.
