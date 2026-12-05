# Anta agent benchmark runner

This benchmark measures how coding agents use Anta from the current checkout.
Coloph Agent Inspect records Codex runs in Inspect AI.
The smoke sample renders one Anta Button with React.

## Run the smoke sample

Use [uv](https://docs.astral.sh/uv/), Docker with Buildx, and pnpm.
Set up [Hugging Face publishing](#publish-a-run) before launching the smoke sample.

From the repository root, run:

```sh
pnpm --config.use-node-version="release/$(cat .node-version)" install --frozen-lockfile
cd benchmarks/agent-usage/runner
uv sync --locked
uv run python build_runtime.py
uv run python run.py eval --name "Smoke sample" smoke.py
uv run inspect view
```

Run `build_runtime.py` after changes to the container setup, starter, or dependency pins.
Reuse the runtime for prompt and grader edits. The runner builds Anta on the host and copies the package and source from the active checkout.
For host builds and checks, pnpm selects the Node release in [`.node-version`](../../../.node-version).
Packaging uses npm from that release.
On a host with an existing Codex CLI sign-in, the runner reads its ChatGPT session from `auth.json`.
It passes the session to the temporary controller and keeps the refresh token on the host.
The runner checks the session expiry before launch. Renew an expiring session in the host CLI.

To use a separate login for evaluations, set `CODEX_HOME` in `runner/.env.codex`.
Use an absolute path to the directory that contains that login's `auth.json`.
This setting takes precedence over the shell's `CODEX_HOME` and applies only
to the benchmark runner. If the setting is missing from this file or the login is invalid, the run stops.
Set it in the main checkout to use that account in new Codex-managed worktrees.
Codex copies this file through `.worktreeinclude`. Keep publishing settings in
`runner/.env`.

On a host without a file-based CLI sign-in, enable device code login and run `uv run python run.py login`.
Docker saves that login in a private volume. Use `--auth-volume <name>` to select a specific volume.

Use `--max-samples 4` to run up to four samples at once.
The runner uses `gpt-5.6-luna` by default. Use `--agent-model <model>` to select another Codex model.
Inspect labels the run `codex/<model>`. The Codex controller makes the model calls.
For `suite.py`, use `-T agent_effort=<effort>` to override the model's default reasoning effort.
Give each evaluation a `--name`. The published run list displays it in the Task column.
Use `--tags` to add comma-separated labels. The runner adds no tags by default.
The runner publishes each completed evaluation and retry to the configured Space.
Use `--no-publish` only when a run needs to stay local. Record the reason.
Inspect writes scores to a new directory under `logs/`. Coloph writes agent
records to `agent-runs/`.

[Coloph Agent Runtime 0.3.2](https://github.com/golergka/coloph-agent-runtime/releases/tag/v0.3.2)
disables account apps and orchestrator skills and MCP tools by default.
Session capture rejects app instructions and an orchestrator skill catalog.
Codex's built-in system skills remain available.

## Inspect documentation exposure

Open **Transcript** and find **Anta documentation exposure** for the summary.
Open **Metadata** for package provenance, tool event IDs, and matched line ranges.
The runner matches command output against the exact package used in the run.
It prefers the output from the original Codex session when both tool records exist.
Numbered matches can include individual search results.
The diagnostic records what text appeared in tool output.

A target section can show a body excerpt, a heading only, or no observed text.
An unavailable transcript, package, or target heading gives an unknown result.
The benchmark score uses the existing application checks.

## Run the two-view sample

```sh
uv run --locked python run.py eval --name "Two views" two_views.py
```

Chromium checks component use and behavior in the worker. Each behavior check earns partial credit.
The prompt describes the UI. The use score measures whether the agent chooses Anta Tabs on its own.
Find submitted source and the detailed grade in the sample’s artifact directory under `.build/artifacts/`.

## Open an app from Inspect

The benchmark builds each submitted app after grading. The sample result links to the interactive app and a read-only source browser.
The source browser shows files changed by the agent first. Unchanged project files are under “Other project files.”
It compares the final files with the starter after the sample context is applied.
It lists source files that are binary, unreadable, or larger than 1 MiB. Lockfiles and build dependencies are excluded.
The source browser also shows the sample document, the submitted prompt, and the grader result.
The grader result explains each failed check and includes the full recorded data.
Start the local app server from the runner directory:

```sh
python3 -m http.server 18765 --bind 127.0.0.1 --directory .build/artifacts
```

Keep the server running while you open the link in Inspect. Set `ANTA_PREVIEW_ORIGIN` before the evaluation to use a different server origin.
If the app build fails, the sample result includes the build error.

## Run the default suite

```sh
uv run --locked python run.py eval --name "Default suite" suite.py --max-samples 3
```

Inspect reports behavior, Anta use, and source scores. Each mean includes only samples that define that score.

## Run the calibrated cohorts

Use `cohort=baseline` to run one prompt per greenfield or existing-project
sample. Run `cohort=onboarding` separately. The baseline uses the calibrated
prompt when available. For other samples, it
uses the top-level prompt or the highest context level if there is no
top-level prompt. Existing-project samples keep their own starters.
The sample's setup policy determines whether the runner activates Anta
before the agent starts. See [Set up Anta for the task](../AGENTS.md#set-up-anta-for-the-task).

```sh
uv run --locked python run.py eval --name "Anta baseline" suite.py \
  -T agent_effort=low \
  -T cohort=baseline --max-samples 4 --continue-on-fail --retry-on-error=1
```

### Resume an interrupted evaluation

Keep the original Inspect log. Run this command from the runner directory
with the same clean runner commit, Anta package, and runtime image.

```sh
uv run --locked python run.py retry path/to/run.eval --max-samples 10
```

Inspect carries completed samples into the new log and retries interrupted
or errored samples. A failed benchmark score counts as a completed sample.
Use the newest log for another retry. The runner checks the environment
recorded in the log before it starts the controller.

Inspect records the checkout revision and the package hash. Workers receive
Anta source and package files without the benchmark directory.

Use `cohort=reproductions` to select variants with prior evidence of a target mistake.
Use `cohort=controls` to select variants with prior evidence of the requested behavior. Some earlier runs supplied app code.
Each cohort selects the recorded prompt variant and uses the current setup policy.

```sh
uv run --locked python run.py eval --name "Reproduction cohort" suite.py \
  -T cohort=reproductions --max-samples 3
```

Use `cohort=existing-project` to select samples that supply a starting app.
Omit `context_level` for the `reproductions` and `controls` cohorts. For an
existing-project prompt variant, pass both `-T cohort=existing-project` and
`-T context_level=<level>`. [Sample records](../samples/README.md)

## Filter by failure class

The sample's **Info → Metadata** section lists the [failure classes](../samples/FAILURE-CLASSES.md)
that each sample tests. Keep the cohort and context settings for the experiment.
Run this command to select samples that test both onboarding and component contracts.

```sh
uv run --locked python run.py eval --name "Onboarding and component contracts" \
  suite.py -T cohort=baseline -T failure_class=onboarding,component-contract
```

Use one class to select any sample in that class. Run names and tags still
identify the whole evaluation.
Use `-T cohort=onboarding -T failure_class=onboarding` to select the seven onboarding samples.

## Reproduce exploration failures

The default suite runs every greenfield sample with a top-level prompt.
Higher context levels select prompt variants. The same browser grader scores
all variants of a sample.
Only samples with a prompt for the chosen level are included. Use `--sample-id` to rerun a specific sample.

```sh
uv run --locked python run.py eval --name "Context level 1" suite.py -T context_level=1 --max-samples 2
```

See [the context designs](../samples/README.md) for the source evidence and the additions at each level.

After a trial, print one result per sample and epoch from the Inspect log.
Compare the failed checks with the target mistake in the sample notes.
Keep error and pass results in the trial record.

```sh
uv run --locked python calibration_results.py logs/my-batch/*.eval
```

## Compare the shared prompt offline

The [original cue pilot](../calibration/offline-cue-2026-12-01.md) used an
earlier starter without Anta registration. For a new comparison, keep the setup
policy, tasks, runtime, package, model, and effort fixed across both conditions.
Keep the workers offline.

```sh
uv run --locked python run.py eval --name "Offline cue" suite.py \
  -T agent_effort=low --sample-id 01-two-views,02-dismissible-notice --epochs 2
```

Set the shared prompt in `app_server.py` to `"Use anta.design."` for one run.
Set it to `None` for the other run. Start a new evaluation after each edit.
Restore the shared prompt after the comparison. Inspect records the prompt in
the `developer_instructions` field of each sample.

Compare behavior and use scores by task and repeat. Report execution errors
separately. Read tool results to check whether a command retrieved content.
Compare successful reads with source changes and the relevant grader checks.

## Run the install and migration samples

All seven onboarding prompts ask the agent to install `@antadesign/anta`.
Two tasks start with an empty app. Five start with an existing app that
uses native markup without Anta.

| Tasks | What the agent must do |
| --- | --- |
| [Install](../samples/onboarding-install/prompt.md) and [install for CI](../samples/onboarding-install-ci/prompt.md) | Add a runtime dependency and leave the Vite React app empty. The first task checks a production build. The second checks a clean `npm ci` install. |
| [Kiosk](../samples/onboarding-kiosk/prompt.md) and [upload](../samples/onboarding-upload/prompt.md) | Migrate existing controls to Anta and preserve the required behavior. Use granular imports for the kiosk. Use the full JavaScript and CSS bundle for the upload screen. |
| [FAQ](../samples/onboarding-faq/prompt.md), [settings](../samples/onboarding-settings/prompt.md), and [toolbar](../samples/onboarding-toolbar/prompt.md) | Migrate existing controls to Anta and preserve the required behavior. |

The onboarding starters have no Anta dependency. Workers can reach approved
public documentation and the public npm catalog through separate local services.
The shared instruction is `Use Anta.` The services block the Anta website and
public benchmark sources.
Anta's npm metadata and tarball come from the prepared development revision.
The tarball contains version-matched Markdown. After installation, the app can
read the guide in `node_modules/@antadesign/anta/docs/install-config.md`.

The runner supports `npm install`, `pnpm add`, and `bun add` with the same
tarball. Inspect checks the digest of the installed package.
Inspect records required import routes under **Source**.

```sh
uv run --locked python run.py eval --name "Anta onboarding" suite.py \
  -T cohort=onboarding --max-samples 2
```

To add the package name to the shared developer instructions, set
`-T name_anta_package=true`. The prompts stay the same. For a comparison, use
the same sample, Anta revision, model, and effort.

To check all three package managers and the onboarding fixtures without inference:

```sh
uv run --locked python -m unittest discover -s tests -p test_onboarding.py -v
```

## Test the graders without inference

With the runtime image and the checkout package from a recent evaluation, run:

```sh
uv run --locked python -m unittest discover -s tests -v
```

The integration tests load passing and failing apps into fresh workers. They check the browser scores and the Inspect verdict.
They require the prepared Docker runtime image. They use no Codex sign-in or model calls.

Fixtures use the sample's baseline prompt by default. Set `context_level` in
`expected.json` to check a different prompt variant. Use `steps` to assert the
score for each affected requirement as well as the aggregate behavior score.

Set `ANTA_FIXTURE_SAMPLES` to a space-separated list of sample IDs to check one batch.

```sh
ANTA_FIXTURE_SAMPLES='15-folder-disclosure 19-service-filter-tabs' \
  uv run --locked python -m unittest discover -s tests -p test_graders.py -v
```

### Renderer configuration

The grader uses debugger breakpoints after submission to observe `configure()`
calls and renderer state during JSX projection. It observes the Chromium page,
the live Next.js server, and the Node workers that prerender pages during
`next build`. The grader loads the spy from outside the submitted workspace.

The grade includes the observations in `diagnostics.rendererConfiguration`.
A confirmed failure also appears in the Anta-use score and its explanation.
The build report appears under `prerender`, even if the app fails to build.
A custom renderer can produce an indeterminate observation. Anta-use scoring
continues with the sample checks.

To run the renderer matrix and the toolbar reference submissions without
inference, use the current benchmark runtime image.

```sh
ANTA_ONBOARDING_SAMPLES=onboarding-toolbar \
  uv run --locked python -m unittest discover -s tests -p test_onboarding.py -k test_reference_submissions -v
```

## Publish a run

Create a public [Hugging Face Static HTML Space](https://huggingface.co/new-space).
Publish only logs that you can share publicly.
Create a [fine-grained token](https://huggingface.co/settings/tokens) with write access to that Space.
Set these values in the runner's local `.env` file.

```dotenv
ANTA_HF_SPACE=owner/space-name
HF_TOKEN=your-token
```

If automatic publication fails, pass the finished Inspect log to the publisher.

```sh
uv run --locked python publish.py logs/run-id/your-run.eval
```

The publisher prints a link to Inspect View on the Space's `hf.space` domain.
The Space's root page lists all published runs in Inspect View.
Each log has its own link. Later uploads keep earlier links and logs available.
To rebuild the root page without publishing a run, run `uv run --locked python publish.py --refresh-index`.
The bundle contains the Inspect log, viewer, built apps, and source browsers.
The publisher changes app and source links in the bundled log to the Space URLs.
Keep the artifact directories until publication is complete.

Raw Codex session files can contain sensitive data in prompts and tool output.
The public bundle includes these files by default.
The sample result links to the original session file.
Use `--exclude-sessions` with `publish.py` to omit them.
Keep the agent record directories until publication is complete.

The runner publishes successful logs with a result for every planned sample.
It keeps incomplete logs locally for retry. It checks the Space before launch.
Use `--log-dir` to choose the parent directory for the run logs.

```sh
uv run --locked python run.py eval --name "Default suite" suite.py \
  --max-samples 3
```

## Private live viewer

Inspect can write running logs to a private Hugging Face bucket. A separate private
Docker Space can show those logs with Inspect View. The public results Space still
contains completed, explicitly published runs. The private viewer shows transcripts
as plain text. This prevents rich log content from running in the viewer.

A Docker Space requires an eligible Hugging Face plan. Storage usage can incur
charges. See [Spaces](https://huggingface.co/docs/hub/spaces-overview) and
[storage pricing](https://huggingface.co/pricing#storage).

1. Create a private bucket and a separate private Docker Space.
2. Give the runner token read and write access to the bucket and read access to the private Space.
   Set `ANTA_HF_LIVE_TOKEN` for a separate token, or use `HF_TOKEN`.
3. Give a separate Space secret named `HF_TOKEN` read access to the bucket.
4. Set `ANTA_HF_LIVE_LOG_DIR` on the Space to the bucket path, such as
   `hf://buckets/owner/bucket-name/runs`.
5. Upload the files in `live-viewer/` to the private Space.
6. Set `ANTA_HF_LIVE_LOG_DIR` to the same path in the runner's local `.env`.
7. Set `ANTA_HF_LIVE_SPACE` to the private Space ID in the runner's local `.env`.

The Space must remain private. Its authenticated edge controls access to the
viewer. The viewer binds to loopback behind nginx and restricts file access to
the configured log directory. The viewer reads the bucket with its own token.
The runner writes logs to the bucket while Inspect evaluates the samples.
The viewer can lag behind the running evaluation between log syncs.

Open the private `hf.space` URL in a top-level tab. Inspect blocks embedding.
Do not put a token in the URL. The authenticated direct URL requires verification after deployment.

## Isolation and limits

Each evaluation starts one signed-in Codex controller and one outbound proxy.
The controller reaches the proxy over a private Unix socket.
The proxy permits HTTPS and WebSockets to `chatgpt.com` and `auth.openai.com`.
The Docker host must be trusted. All samples share the signed-in account's Codex quota.

Each sample starts a fresh worker with one private tool connection to its Codex conversation.
The worker has loopback networking only. It gets a writable React and TypeScript app
and read-only Anta dependencies, docs, types, and source.
Anta source is available at `/opt/anta-source`.

The controller, proxy, and workers use one image. It contains the locked dependencies, including React, TypeScript, and Vite.
Workers use Chromium Headless Shell for browser grading.
Workers share those image layers. The runner mounts the prepared Anta package and source snapshot read-only.
During preparation, npm records the local Anta tarball as a direct dependency in
`package.json` and `package-lock.json`. The host can fetch registry metadata
when the npm cache is empty.
The runner copies both files into each worker and mounts the package in `node_modules`.
The worker has no host checkout mount. The onboarding cohort uses the install setup above.
Default tasks start with the empty app. Pass `-T cohort=existing-project` to run tasks that supply an app in `starter/src/`. The runner overlays that source before the agent starts. The runner copies grading scripts after the agent turn ends.
The grader integration tests load their own fixtures in separate workers.
