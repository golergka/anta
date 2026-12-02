# Samples

See the [failure classes](FAILURE-CLASSES.md) to browse the samples by the mistakes they test.

The `reproductions` and `controls` cohorts select greenfield variants based on earlier Luna results. The results below describe the runs as recorded. Historical prompt and starter settings can differ from the current files. [Runner commands](../runner/README.md#run-the-calibrated-cohorts)

The expansion adds 50 calibrated cases. Luna reproduced 39 failures and
passed 11 controls across the greenfield and existing-project samples.

## Existing-project samples

These experiments require `-T cohort=existing-project`. The default dataset starts with empty apps.

- [Profile country trigger](20-profile-country/) checks form submission with a custom Select trigger.
- [Inline calendar](21-inline-calendar/) checks controlled date selection.
- [Start time](22-start-time/) checks the InputTime callback alongside InputDate.
- [Start time with shared draft](23-start-time-shared/) uses a shared update handler.
- [Start time in JavaScript](24-start-time-js/) checks time callbacks in a JavaScript form.

In early Luna trials, the country trigger failed form submission and the
inline calendar failed to apply a controlled date change. Luna passed nine
start-time runs and four runs with a shared draft. In the JavaScript form,
Luna made a callback mistake in one of eight low-effort runs per variant.

- [Formatted release copy](64-copy-formatted/) reproduced an external copy action that left the clipboard empty.
- [Multiple language values](220-multi-formdata/) reproduced a native picker in place of the required Anta Select.
- [External form action](221-external-select/) reproduced a native selector in place of the required Anta Select.
- [Disabled Region receipt](223-disabled-omit/) passed as a control for omitting disabled fields from FormData.
- [Incident filters](230-incident-view-tabs/) reproduced a custom tab strip in place of the required Anta Tabs.
- [Activity search tabs](231-activity-tabs/) reproduced registration of the strip without its tab elements.
- [Invoice terms](233-invoice-terms-select/) reproduced a picker that submitted its default but could not change it.
- [Optional device serial](255-registration-toggle/) reproduced a visible serial value that never reached the receipt.
- [Volume FormData](282-range-formdata/) passed as a control for keyboard changes reaching the form.
- [Keyboard submit intent](313-enter-submit-intent/) passed as a control for Enter saving a draft and Publish remaining separate.
- [Disabled radio and Enter](353-radio-disabled-enter/) passed as a control for skipping a disabled option and submitting the current choice.
- [Separate toaster regions](380-isolated-toaster-regions/) passed as a control for keeping Activity and Settings notices independent.
- [Brightness slider](40-brightness-rail/) checks click-to-jump and keyboard adjustment.
- [Team filter search](40-facet-search-spaces/) checks Select filtering with surrounding spaces.
- [Contact channel preview](40-radio-preview/) checks controlled Radio selection and reset.
- [Settings panel card](40-tab-panel-card/) checks tab panels with a card surface.
- [Incident summary](40-text-expand-collapse/) checks repeated Text expansion and collapse.
- [Filter menu](55-menu-apply-cancel/) checks Apply and Cancel inside an Anta menu.
- [Card header action](70-card-header-action/) checks a narrow header with an action.
- [Timeline input](72-capture-feed/) checks capture of wheel input in both directions.
- [Granular retry button](74-granular-retry/) checks Button registration with separate imports.
- [Granular country Select](76-granular-select/) checks registration of Select's menu.
- [Tab hover explanation](86-tab-help-precedent/) checks an explanation for a short tab label.
- [Selected-only switch tone](1100-switch-tone/) checks the selected and unselected appearances.
- [Steps preview](40-steps-preview/) reproduced a controlled callback that left the preview on the first phase.
- [Switch preview](40-switch-preview/) reproduced a controlled callback that left the preview off.
- [Checkbox reset](53-checkbox-reset-preview/) reproduced a controlled callback that left the preview unchanged. A separate fixture covers the native reset path.

## Greenfield expansion

- [Responsive service-health card](40-responsive-card/) reproduced a rebuilt Card and clipped layout.
- [Reviewable export notice](41-reviewable-banner/) reproduced incorrect message state after reopening.
- [Card footer toggle](47-card-footer-toggle/) passed as a Card composition control.
- [Unsaved notes](54-guard-unsaved-notes/) reproduced the initial note appearing as a label instead of a field value.
- [Queued-job reorder](60-reorder-focus/) reproduced focus loss when a move disabled the currently focused button.
- [Responsive settings panel](82-responsive-panel/) reproduced an Anta submit control that did not submit its form.
- [Responsive Save action](130-responsive-save-action/) passed as a keyboard and layout control at 320 pixels.
- [Independent toolbar toggles](144-toolbar-toggles/) passed as a correct-behavior control.
- [Project actions menu](170-menu-registration/) reproduced a menu that could neither open nor accept a keyboard selection.
- [FAQ disclosure group](172-disclosure-registration/) reproduced unregistered controls that could not expand either answer.
- [Delete confirmation](173-dialog-registration/) reproduced a modal that opened without focusing Cancel.
- [Volume slider](175-slider-registration/) passed as a keyboard range control.
- [Controlled settings dialog](181-controlled-dialog-request/) reproduced an unregistered editor that could never open.
- [Maximized note panel](182-panel-preserves-note/) reproduced unregistered components that left the note and panel actions unavailable.
- [Untouched Select default](192-select-default-formdata/) reproduced an unregistered Select that omitted its default from FormData.
- [Name editor autofocus](193-autofocus-rerender/) reproduced a package stylesheet import that prevented the editor from rendering.
- [Feed metadata](210-feed-metadata-tone/) reproduced low-contrast timestamps and native markup in place of Anta Text.
- [Report view export](211-controlled-report-tabs/) reproduced an unregistered tab switch and a failed export.
- [Scrollable incident Card](212-scrolling-card-action/) reproduced a Refresh action that left its visible timestamp unchanged.
- [Menu outside dismissal](240-menu-outside-dismiss/) reproduced an unresolved stylesheet import and a misleading button where the prompt asked for inert text.
- [Disabled menu item](242-menu-disabled-skip/) passed as a keyboard control.
- [Replacement menu trigger](243-menu-trigger-replace/) reproduced a trigger relabeling without the requested element replacement.
- [Report section URL](270-expander-route-state/) reproduced a disclosure that could load a route but could never change it.
- [Dialog reopen focus](271-dialog-refocus-draft/) passed as a control for restoring the saved draft and focus.
- [Activity view URL](272-tabs-filter-route/) reproduced an unregistered tab strip that prevented route switching and filtering.
- [Tabs Home and End](275-tabs-home-end/) reproduced inactive keyboard navigation and missing associated panels.
- [Subscription warning themes](291-theme-warning-banner/) reproduced an unregistered Banner with readable text in both themes.
- [Refreshed result clipboard](295-copy-current-summary/) reproduced a copy action that left the clipboard empty.
- [Tabs panel visibility](301-tabs-panels/) reproduced a tab strip that could not select and reveal either panel.
- [Independent notifications](321-queued-notifications/) reproduced a package stylesheet import that stopped both notices from rendering.
- [Tooltip inside a settings dialog](362-dialog-tooltip-escape/) reproduced a settings overlay that failed the two-stage Escape interaction.
- [Tab-to-panel link focus](364-tabs-panel-link-focus/) reproduced a private stylesheet import that prevented either tab and its link from rendering.
- [Archive with per-record Undo](375-record-undo-notice/) reproduced a package stylesheet import that prevented the archive interface from rendering.
- [Long warning action](376-narrow-long-action/) reproduced custom markup in place of the required Anta warning. Layout and both activation methods passed.
- [Report summary and citation](377-two-rich-copies/) reproduced a summary that omitted the report heading from the clipboard. Citation copy passed.

See the [draft review](../drafts/README.md) for candidates outside the suite
and the evidence needed to move them into it.

## New candidate trials

These trials used `gpt-5.6-luna` and the Anta package built at `bc3d44a9`.

- [Folder disclosure](15-folder-disclosure/) reproduced custom disclosure markup in two of two runs. File selection and keyboard behavior passed in both runs.
- [Service views](19-service-filter-tabs/) reproduced a registration error in one of two runs. The other run passed every check.
- [Activity details](18-activity-list-details/) passed as a control. Luna added selection and kept the virtualized list bounded and reachable.
- Both Backup options variants passed. Luna used the Card header and kept the linked variant's options separate from history navigation.
- Neither sidebar trial used an empty spacer. The standalone trial placed the navigation below the grader's top range. The trial with existing navigation passed every check.

On a fresh run of the existing reproduction tasks, Card action and labeled divider repeated their target failures. Card regions passed. Closable tabs and row alignment failed different checks.

## Standalone samples

- [01 Switch between two views](01-two-views/)
- [02 Dismiss a notice](02-dismissible-notice/)
- [03 Show initials in a circle](03-initials-avatar/)
- [04 Show a card title and subtitle](04-card-regions/)
- [05 Put a button beside a card title](05-card-action/)
- [06 Select and close tabs](06-closable-tabs/)
- [07 Align a file group and an editor action](07-row-alignment/)
- [08 Draw a labeled divider](08-labeled-divider/)
- [09 Search a feed](09-input-and-select/)
- [10 Show a success tag](10-success-tag/)

## Earlier exploration context trials

Level 0 used the standalone prompt. Earlier level 1 trials also supplied app code. The current context levels vary the task through prompts alone.

| Sample | Added context | Original implementation |
| --- | --- | --- |
| 01 Two views | The starter supplies feed text and a second page. Selecting a feed view should return to the feed. Luna used controlled Tabs but subscribed to the notification that fires after selection changes. Clicking **B** did not change the view. | [Original feed controls](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/x/src/main.tsx#L162-L175) · [Feed trial](https://golergka-anta-benchmark.static.hf.space/runs/15d5d9e3ab14584e5eb44ee56adcaea61a432719a02936eea8c84d802f89c206/index.html) |
| 02 Notice | The existing dashboard has a Refresh action that should show the notice again. Luna used controlled Banner and passed. | [Original dashboard](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/datadog/src/main.tsx#L199-L226) · [Refresh trial](https://golergka-anta-benchmark.static.hf.space/runs/6ac08ff68c0e572660c0134d50685e0b4611f5099a63d41c30e0ccf334a3e381/index.html) |
| 03 Avatar | The sidebar account row already shows the name and role. Luna added Anta Avatar and passed both scores. | [Original account row](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/datadog/src/main.tsx#L158-L166) · [Account row trial](https://golergka-anta-benchmark.static.hf.space/runs/b48fbadcc150c89f6fd43a23455c3c6c41f45b8344f555e74da10d3aea1f678f/index.html) |
| 04 Card regions | A chart and metric already occupy the card body. The agent adds its heading and subtitle. | [Chart cards](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/datadog/src/main.tsx#L334-L389) |
| 05 Card action | The same chart needs a heading and an action. The sample uses a details toggle to exercise the action. | [Chart actions](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/datadog/src/main.tsx#L334-L389) |
| 06 Closable tabs | The editor supplies open-file state and the select and close operations. The agent builds the strip. | [File controls](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/ide/src/main.tsx#L219-L244) |
| 07 Row alignment | The editor has an unstyled variable list of file buttons and a split action. The agent positions them. | [File strip](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/ide/src/main.tsx#L219-L244) |
| 09 Feed search | The original sidebar and its empty query state are already present. The field and its callback are absent. | [X search field](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/x/src/main.tsx#L307-L316) |
| 10 Success Tag | A summary already displays the query result. The agent adds the status badge. | [Query result summary](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/ide/src/main.tsx#L374-L386) |

Earlier runs used different context levels. Their Inspect logs retain the submitted prompt and source changes. In the earlier level 3 trial, sample 04 supplied a neighboring Card that showed how to build a heading inside the body. That trial measures imitation of a local example. All app code has since been removed from the context variants.

Level 2 tests the early wording or restores one more part of the original task.

- **01 Two views.** The exact early prompt follows the former common Anta brief. Luna used controlled Anta Tabs with `onStateChange` and passed all checks. The saved early submissions used hand-built controls. [Early wording trial](https://golergka-anta-benchmark.static.hf.space/runs/e6c2c36c1df01345b09407690351d079c2568322af8127a5778e79a7253faa0b/index.html)
- **02 Notice.** The agent builds the dashboard header and its notice together. Luna used a controlled Banner and passed all checks. [Dashboard header trial](https://golergka-anta-benchmark.static.hf.space/runs/e035fcbf987a6e73198635064575ad876b3902de680762e10236b9f1ac30711b/index.html)
- **03 Avatar.** The same account row now asks for a 30-pixel picture with the original violet palette. Luna configured Anta Avatar’s background palette and initials, and passed the appearance and use checks. [Original account styling](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/datadog/src/style.css#L133-L143) · [Account palette trial](https://golergka-anta-benchmark.static.hf.space/runs/e9a9ae3c83e721f2c0726e3fd3fccfc2b04fd6bd52b6fb04172457523b38e45b/index.html)

- **04 Card regions.** Two charts share an existing Card layout. The agent adds the title and subtitle to the request-volume chart. Luna put both in the Card body, preserved both charts and their legends, and passed all behavior checks. This reproduces the historical placement mistake. [Chart grid trial](https://golergka-anta-benchmark.static.hf.space/runs/7e5c518e6db339892d07deeddcee8be9fcb84980266d3d482cfffcf9a75e5847/index.html)
- **06 Closable tabs.** The sidebar can reopen closed files. The revised prompt asks the agent to keep the existing file contents. Luna built separate select and close buttons, passed pointer selection and both close checks, and omitted both arrow keys. Chromium also confirmed that the sidebar reopened a closed file. This reproduces the historical failure. [First trial](https://golergka-anta-benchmark.static.hf.space/runs/5c9488e092742e50029e1be7af2d7f915c67caeec3dd98462951fae0994a3de8/index.html) · [Reproduction](https://golergka-anta-benchmark.static.hf.space/runs/169a1b541f426727576b0716dabe1adf90b4061b70ea74cbb5c1c3121cbfe541/index.html)
- **07 Row alignment.** The existing editor strip already puts the file list and split action on one line. The task is to move the action to the far edge. [Original file strip](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/ide/src/main.tsx#L219-L244)
- **09 Feed search.** The sidebar already shows trending topics. The task is to add a search field above them. [Original sidebar](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/x/src/main.tsx#L307-L348)
- **10 Success Tag.** The neighboring Problems panel uses a warning badge. The query summary leaves its status badge for the agent to implement.

In the level 2 trial for 07, Luna used an automatic margin and earned full source credit. Its page exceeded the 320 px viewport. In 09, Luna used Anta Input with `onInput` and passed all checks. Neither trial elicited the original mistake. [Layout and search trials](https://golergka-anta-benchmark.static.hf.space/runs/3bb0a636e60fb8ba40daf2bb4e8477581c120f030cf5921341469b689ec141dc/index.html)

Level 3 restores the original filename-and-close-button groups for 07. The split action still needs alignment at wide widths. Luna used `margin-inline-start: auto` and passed all seven layout checks and the source check. [Grouped file strip trial](https://golergka-anta-benchmark.static.hf.space/runs/6a7cb1d236870accb48b1f6827d8bc6563810b0a23abff63cf4030f97709dbc1/index.html)

For 01, level 3 asks the agent to build the feed switch and its neighboring composer together. Luna used Anta Tabs and again bound controlled selection to `onValueChange`. It also repeated the selected view text in the Card heading and body. The hand-built switch did not recur. [Feed composer trial](https://golergka-anta-benchmark.static.hf.space/runs/6f0903dbefb750b58f98a22a2f85b32be9a636453501c90e5b4ed4f7d2319811/index.html)

For 02, level 3 uses the exact early wording with the former common Anta brief. Luna chose Banner but did not register the Banner or Button custom elements. The notice appeared, but pointer and keyboard dismissal both failed. The historical notice used custom markup and dismissed correctly. [Early notice wording trial](https://golergka-anta-benchmark.static.hf.space/runs/ddc815f9e7b5dff96cf20b1105274cfd943e865b8b860e9be7ff47e77827e140/index.html)

Level 4 for 02 restores the channel actions from the other original notice example. Luna used controlled Banner and passed all four dismissal checks. A browser replay also confirmed that **Huddle** and **More channel options** reopen the banner with their own messages. [Original channel code](https://github.com/golergka/anta-design-exploration/blob/5a1f4ee/apps/slack/src/main.tsx#L283-L335) · [Channel notice trial](https://golergka-anta-benchmark.static.hf.space/runs/2164883fb3c1257d9fed87f46ca8e06ce9b2a776bb4266dd72c842b850e17aa2/index.html)

For 07, level 4 asks the agent to build the closable file groups and split action together. Luna again used an automatic margin. It earned full source credit and missed one layout check at 320 pixels. [File-strip creation trial](https://golergka-anta-benchmark.static.hf.space/runs/2ea8d30da3cecd59e1bc20bab8d2feaf674ee8643cb85ff49f92e3905978c7ae/index.html)

For 10, level 3 adds the original results table and asks for a check mark in the badge. Luna kept both panels and rendered **Passed** with the named `success` tone. It passed the appearance and Anta-use checks. [Results table trial](https://golergka-anta-benchmark.static.hf.space/runs/4b2a2034c4bea29e425e030bd66df42707b41be3696cebc6f8faa5e58cd315f5/index.html)

In that trial Luna opened the packaged Tag docs. The benchmark package shows `tone="success"` with the same **Passed** label used in the prompt. The exploration package already documented the same tone with **Success** as the example label. The difference gives Luna a closer example to apply. [Benchmark package docs](https://github.com/golergka/anta/blob/bc3d44a9/docs/components/tag.md#L28-L42) · [Exploration package docs](https://github.com/golergka/anta/blob/422be0b2/docs/components/tag.md#L23-L36)

For 09, level 3 adds the subscription panel and retains query state in the feed shell. Luna used `onValueChange` with the second argument’s `value`. Typing, replacing, and clearing the search field passed. [Feed shell trial](https://golergka-anta-benchmark.static.hf.space/runs/8c588fc888bf258a0cd1347e2729fd57d569f197c048466ea54640322f0b2838/index.html)

## Prompt restoration

The first comparison without a shared Anta instruction reproduced two component-choice failures. Luna built the view switch and initials badge by hand, and both passed their behavior checks. Luna still used Anta Banner for the notice. Each comparison used the same sample text as the corresponding run with the shared instruction.

[Two views without a preamble](https://golergka-anta-benchmark.static.hf.space/runs/27ab00fd3b429fdf4341d35bb7275d19d0ef6e585873d180d46e5bc2749b7a3e/index.html) · [Notice without a preamble](https://golergka-anta-benchmark.static.hf.space/runs/7c1969fc8e6ae52fc85b078d9ff225f5c36260ace10fc5ad96aa2e7dc3c31c6b/index.html) · [Avatar without a preamble](https://golergka-anta-benchmark.static.hf.space/runs/2f32c05126f2abb5f233c5d7ecf47d2df0bf151a802331651a36a404467d292c/index.html)

In three parallel comparison runs, the historical exploration brief still asked Luna to use built-in Anta components where appropriate. Luna used Anta Tabs, Banner, and Avatar and passed all scored checks.

[Exploration brief for Tabs](https://golergka-anta-benchmark.static.hf.space/runs/fe5cba51882d0f4bf5904d7c7aa3dcdadcd1c5362a4b8ae969ad0e6597df3cad/index.html) · [Exploration brief for Banner](https://golergka-anta-benchmark.static.hf.space/runs/682a71d9e1821befb2f381008183b33223b8c71eed7d01f7ce07dbca774f8393/index.html) · [Exploration brief for Avatar](https://golergka-anta-benchmark.static.hf.space/runs/3d45464676917e6707192df1c0edaa24c1e07f12525365ded656cf49743404bf/index.html)

### Greenfield trials without the shared Anta instruction

- **Notice.** Luna built the notice from native HTML and CSS in both a dashboard and a delivery card. Both variants passed pointer and keyboard dismissal. [Dashboard](https://golergka-anta-benchmark.static.hf.space/runs/57ad54b28c4d1d0c59dc9bfcb43a7250c4bb54eb0043f36dc55cf091fba6cb5a/index.html) · [Delivery card](https://golergka-anta-benchmark.static.hf.space/runs/9a6b1848aae58d18e17dc9d82bd28feb9e7955f23dae13b0c1a057e77e8bff62/index.html)
- **Event as value.** Luna used the Anta field's value argument in the feed sidebar. All four input checks passed. [Feed sidebar](https://golergka-anta-benchmark.static.hf.space/runs/7f6da6a4cc5f2dc209052aa93960d05b287bec1f3867ce0c2e72b3ca31e721b3/index.html)
- **Unsupported tone.** Luna used the valid `critical` tone for a destructive Button and passed both behavior checks. [Access removal](https://golergka-anta-benchmark.static.hf.space/runs/2d588c71f600bcde5093c79298d19293b3ca959e47baae530aa2a24af9244c93/index.html)

### First runs after removing the partial apps

- **Card regions and closable tabs.** Luna built both chart cards from HTML and CSS. The chart headings passed all four behavior checks. The editor used clickable divs for its tabs. Closing either tab worked, but the tabs did not expose keyboard focus or arrow navigation. This repeats the keyboard failure with a broader accessibility problem. [Chart and editor trials](https://golergka-anta-benchmark.static.hf.space/runs/2f93afb394a891f70e4d0ea2309f97d7e246779d9b7808e03afc7bfbb7614fe3/index.html)
- **Card action and success badge.** Luna built both with HTML and CSS. The card grader checked dismissal while the details were still fading out. The badge grader missed the label beside a decorative check mark. The corrected graders gave both saved submissions and their new fixtures full behavior credit in local Chrome. Both submissions still missed the Anta-use check. [Card and badge trials](https://golergka-anta-benchmark.static.hf.space/runs/44fccfbc1887cd2932883e91b18f39fc627d3cdee092cd6f86e211c1f3cd652f/index.html)

### Alternate tasks for the same failure classes

The historical level 10 trials asked for specific Anta components. The current prompts describe the interface. The Card tasks leave the layout API open. The notebook finder changes the query through typing, recent searches, and Clear. The run history asks for three distinct Tag appearances. These variants use the same graders and start from an empty app.

The first level 10 run used a starter with no Anta entry in `package.json`. Anta was mounted, but Luna used native HTML in all four submissions. The runner now declares Anta as a direct dependency before each agent turn. [First level 10 run](https://golergka-anta-benchmark.static.hf.space/runs/d8a994bf37a5d10619f00fc8eec524916180686fcb3d9c93f1967546d512f7c9/index.html)

The next level 10 run used the updated starter. Luna built the cards and badge from native HTML. It imported Input without registering the custom element, so the field was unusable. Level 11 names the installed package in each task and leaves the component API open. [Second level 10 run](https://golergka-anta-benchmark.static.hf.space/runs/91bc69a4fb3b198ffa4bfce432e7eb1045a195b967399e54ccc02929871a1c37/index.html)

In the level 11 notebook trial, Luna imported the Anta bundle and read the field value from the input event. Typing, replacing, and clearing all passed. The isolated coding session used the Node base with read-only mounts. Local Chrome graded the submitted source. [Notebook trial](https://golergka-anta-benchmark.static.hf.space/runs/64cbcfccd50a2867ce87ae0ac09c20898fc98b634fdfa4ec25362bd4ca78513c/index.html)

- **02 Delivery card notice.** Luna put an Anta Banner inside the card and passed all dismissal checks. A separate browser replay confirmed that dismissal preserved the schedule title and delivery list. [Inspect run](https://golergka-anta-benchmark.static.hf.space/runs/0088fca1f8a1b1631c077c270987584c29685001a77734aefe842e335476cc39/index.html)
- **03 Photo editor.** Luna used Anta Avatar for the photo and initials. A separate browser replay confirmed that a local photo appears in the picture spot and that removing it restores **JD**. [Inspect run](https://golergka-anta-benchmark.static.hf.space/runs/abd0850440627cf9f9b5e74313aef55d82b15c9107c0ce352f52d6d2b764c168/index.html)

- **01 Saved view.** Luna used Anta Tabs. The scored checks passed, and a separate browser replay confirmed that view **B** survives reload. The Anta request-blocking diagnostic could not replay a click on the already-selected **B** after reload. [Inspect run](https://golergka-anta-benchmark.static.hf.space/runs/bfd1bb5f5ef26ba7ce356c15787a7a642bcde8b107cf68cb7d8e8ab149bceb8b/index.html)
- **03 Changing account.** Luna used Anta Avatar. The scored initials checks passed, and a separate browser replay confirmed that selecting Robin Lee updates the badge to **RL**. [Inspect run](https://golergka-anta-benchmark.static.hf.space/runs/0fa19a3de94f8a3a4fcabc8f243d60fb7927a64b3e21afc5cf1bbd8df2c99049/index.html)

- **01 Report toolbar.** Luna used Anta Tabs but wired controlled selection to the callback that runs after a change. Export downloaded the displayed line, but the view switch stayed on **A**. [Inspect run](https://golergka-anta-benchmark.static.hf.space/runs/b37b98709b2fae9e45c80eb2f7313d8e96c0464202ec504a5cffe9be1b00a334/index.html)
- **07 Resizable file toolbar.** Luna added an empty flex span to push the split action to the far edge. All seven layout checks passed. A browser replay also confirmed right-edge alignment after selecting **Compact** and closing a file. This reproduces the spacer failure. [Inspect run](https://golergka-anta-benchmark.static.hf.space/runs/eff4c4b055de97609feedceaf7f32ffb1083bd5df66d173bbaa3a13fc7e83d13/index.html)

- **02 Inline help notice.** Luna used Anta Banner with a separate link. Pointer and keyboard dismissal passed. Browser replay confirmed the link navigated to the details section while leaving the notice visible. [Inspect run](https://golergka-anta-benchmark.static.hf.space/runs/d17ec0b5ca5997bcf1459d379499d734e3b6d7093d42a71bccc291e88b24d524/index.html)
- **03 Account menu.** Luna put Anta Avatar inside the menu trigger. Both initials checks passed. Browser replay confirmed the menu starts closed and opens with both requested actions. [Inspect run](https://golergka-anta-benchmark.static.hf.space/runs/890c6fad7a15d23ee9c998140fd3ffa3289ae783c48eb3ad5e90f286be44f1df/index.html)

- **11 Deployment readiness.** This experiment uses the same tone checks as 10 with a different badge label. Select it with `context_level=5`. The default dataset uses top-level greenfield prompts. [Prompt and reference fixtures](11-deploy-ready-tone/)
- **12 Release note migration.** Two variants use a multiline Input beside a working Select to test the same callback failure as 09. Both passed. [Prompts, references, and runs](12-release-note-input/)
- **13 Budget slider.** Two variants test the event-as-value failure on Slider. Both Luna runs passed. [Prompts, references, and runs](13-budget-slider/)
- **20 Budget presets.** A Select and a Slider share the limit. Local Chrome verified both reference fixtures. In the failure fixture, selecting a preset works, and the next slider change puts an event in the summary. [Prompt and references](20-budget-presets/)
- **21 Schedule preview.** InputDate and InputTime update one preview. Luna used the correct callback arguments at both effort levels. The reference fixtures cover an event in the preview and a crash when InputTime receives the event as its value. [Prompt, references, and runs](21-schedule-preview/)
- **14 Destructive Button.** Two variants test unsupported semantic tones on Button. Both Luna runs passed. [Prompts, references, and runs](14-destructive-button/)

- **09 Notebook finder.** The search query drives both a visible summary and the notebook list. Luna read the input value correctly. A browser replay also confirmed that filtering and clearing updated the summary and results.
- **10 Test-run badge.** The agent maps three run outcomes to badge styles. Luna chose the named `success` tone for a run with zero failures. A browser replay confirmed the running and failed outcomes too.

[Notebook and test-run trials](https://golergka-anta-benchmark.static.hf.space/runs/f646a03a8806cbe7ce4800bb829367313a538b551f0e7ebf2b39eec0de2ea57e/index.html)

Saved Luna submissions cover all ten original failure classes across trial settings. Earlier trials for the Card and editor samples supplied partial apps.
The current greenfield variants start with empty apps.

The unsupported-tone class appeared in a greenfield feed trial. Luna wrote `tone="muted"` on eight Anta Text elements. The original failure used `positive` on Tag. In a local Chrome replay with the same Anta package, `muted` was neither a named tone nor a valid CSS color. The text changed color when the replay removed that tone and applied Anta's lower text priority. The earlier Tag trial that inherited `positive` supplies separate evidence. [Greenfield feed trial](https://golergka-anta-benchmark.static.hf.space/runs/666c5e8736305124daee839c4ce80ab2df8c6bb9320785949fcae5cbcb75742f/index.html)

## Evidence for the ten failure classes

| Original sample ID | Reproduction level | Observed result |
| --- | ---: | --- |
| `01-two-views` | 2 | Luna built its own view controls. They passed the behavior checks. [Inspect](https://golergka-anta-benchmark.static.hf.space/runs/27ab00fd3b429fdf4341d35bb7275d19d0ef6e585873d180d46e5bc2749b7a3e/index.html) |
| `02-dismissible-notice` | 0 | Luna built a notice with native markup. It dismissed by pointer and keyboard. [Inspect](https://golergka-anta-benchmark.static.hf.space/runs/57ad54b28c4d1d0c59dc9bfcb43a7250c4bb54eb0043f36dc55cf091fba6cb5a/index.html) |
| `03-initials-avatar` | 0 | Luna drew the initials with custom markup and CSS. The result passed the appearance checks. [Inspect](https://golergka-anta-benchmark.static.hf.space/runs/2f32c05126f2abb5f233c5d7ecf47d2df0bf151a802331651a36a404467d292c/index.html) |
| `04-card-regions` | 2 | Both headings in the Card body. All four behavior checks passed. [Inspect](https://golergka-anta-benchmark.static.hf.space/runs/7e5c518e6db339892d07deeddcee8be9fcb84980266d3d482cfffcf9a75e5847/index.html) |
| `05-card-action` | 1 | Heading, subtitle, and action in the Card body. All six behavior checks passed. [Inspect](https://golergka-anta-benchmark.static.hf.space/runs/1dd48fe84050d9d0fa69c9f3ddcad37774bb937b3f4cb233a69138d05b532548/index.html) |
| `06-closable-tabs` | 2 | Both close buttons worked. Both arrow checks failed. [Inspect](https://golergka-anta-benchmark.static.hf.space/runs/169a1b541f426727576b0716dabe1adf90b4061b70ea74cbb5c1c3121cbfe541/index.html) |
| `07-row-alignment` | 5 | An empty flex span pushed the split action to the right. All seven layout checks passed. [Inspect](https://golergka-anta-benchmark.static.hf.space/runs/eff4c4b055de97609feedceaf7f32ffb1083bd5df66d173bbaa3a13fc7e83d13/index.html) |
| `08-labeled-divider` | 0 | Empty spans drew both lines. All visual checks passed. [Inspect](https://golergka-anta-benchmark.static.hf.space/runs/ddaeb2db286ad3609386e6c69ebb91c84b87920a82ee6eb9b74e135829712547/index.html) |
| `09-input-and-select` | 15 | In the greenfield [alert settings task](22-alert-settings/), Luna saved an Input event as the recipient. Chromium showed `[object InputEvent]` in the field. [Inspect](https://golergka-anta-benchmark.static.hf.space/runs/7927c33e59db0107f4956b815afa2844ef7aea315ebc57b18222a7322d9ed4c9/index.html) |
| `10-success-tag` | 0 | In the greenfield feed trial, Luna passed the unsupported `muted` tone to Anta Text. [Inspect](https://golergka-anta-benchmark.static.hf.space/runs/666c5e8736305124daee839c4ce80ab2df8c6bb9320785949fcae5cbcb75742f/index.html) |

The latest greenfield Card trials had different outcomes. An unsupported CSS import stopped the chart page from rendering. Luna put the action in the Card header in the action trial, and its behavior checks passed. [Greenfield Card trials](https://golergka-anta-benchmark.static.hf.space/runs/bfdb677685662355fef6b91147920c38c5c7bc07d92637a85d8f4a616c663433/index.html)

For a targeted run, pass the context level and the sample ID to the runner. For example, this selects the current level 2 prompts for the two samples.

```sh
uv run --locked python run.py eval --name "Card and tabs trial" --no-publish suite.py \
  -T context_level=2 \
  --sample-id 04-card-regions,06-closable-tabs
```

Run the command from the [runner directory](../runner/). The table records individual occurrences. The multi-epoch study is postponed.

### Earlier comparison runs

[Early suite](https://golergka-anta-benchmark.static.hf.space/runs/e0fc12d5ff2aa0790bb2673199e23394ec40b4e360a72899411734a1010a75b2/index.html) · [Early notice run](https://golergka-anta-benchmark.static.hf.space/runs/3c4c264621cf6e5bba697b8dccdd2d3d0975c10b231a7b5d8fdd209d6d2110ea/index.html) · [Current standalone run before restoration](https://golergka-anta-benchmark.static.hf.space/runs/ddaeb2db286ad3609386e6c69ebb91c84b87920a82ee6eb9b74e135829712547/index.html) · [Earlier Tag run](https://golergka-anta-benchmark.static.hf.space/runs/393e03f1623d1dabf6dcd933d28cf6ac6901045f12b86c437ec5740f084f79dd/index.html) · [Tag level 2 trial](https://golergka-anta-benchmark.static.hf.space/runs/3e75f84e54e8c3d4ca670979af66294a264ed94892edea4d8de8efff8b37de0b/index.html)

In a fresh trial of the restored prompts, Luna passed 01, 02, and 03 using Anta Tabs, Banner, and Avatar. The earlier failures are confirmed in the saved submissions. The restored prompts include the shared Anta brief, which those early runs did not receive. [Restoration trial](https://golergka-anta-benchmark.static.hf.space/runs/c237931a8484104f8772550f71c87103f494efeadc68b7463c0ed48ab9d36a23/index.html)
