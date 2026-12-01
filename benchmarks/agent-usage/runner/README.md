# Anta agent benchmark runner

This benchmark measures how coding agents use Anta from the current checkout.
Coloph Agent Inspect records Codex runs in Inspect AI.
The smoke sample renders one Anta Button with React.

## Run the smoke sample

Use [uv](https://docs.astral.sh/uv/), Docker with Buildx, and the
Node version in [`.node-version`](../../../.node-version).

From the repository root, run:

```sh
pnpm install --frozen-lockfile
cd benchmarks/agent-usage/runner
uv sync --locked
uv run python prepare.py
uv run python run.py eval smoke.py --name "Smoke test" --no-publish --model mockllm/model
uv run inspect view
```

Run `prepare.py` again after changes to Anta, the starter app, or the container images.
On a host with an existing Codex CLI sign-in, the runner reads its ChatGPT session from `auth.json`.
It passes the session to the temporary controller and keeps the refresh token on the host.
If the host session expires, renew it in the host CLI.

On a host without a file-based CLI sign-in, enable device code login and run `uv run python run.py login`.
Docker saves that login in a private volume. Use `--auth-volume <name>` to select a specific volume.

Use `--max-samples 4` to run up to four samples at once.
Use `-T agent_model=<model>` to select a model from the signed-in account.
Inspect writes scores to `logs/` and Coloph writes agent records to `agent-runs/`.

## Run the two-view sample

```sh
uv run --locked python run.py eval two_views.py --name "Two views" --model mockllm/model -T agent_model=gpt-5.6-luna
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

## Run all ten samples

```sh
uv run --locked python run.py eval suite.py --name "Full benchmark" --model mockllm/model -T agent_model=gpt-5.6-luna --max-samples 3
```

Inspect reports behavior, Anta use, and source scores. Each mean includes only samples that define that score.

## Reproduce exploration failures

Context level 0 runs the ten standalone prompts. Higher levels add a small piece of the original interface.
The same browser grader scores all levels.
Only samples with a prompt for the chosen level are included. Use `--sample-id` to rerun a specific sample.

```sh
uv run --locked python run.py eval suite.py --name "Context level 1" --model mockllm/model -T agent_model=gpt-5.6-luna -T context_level=1 --max-samples 2
```

See [the context designs](../samples/README.md) for the source evidence and the additions at each level.

## Test the graders without inference

After preparing the images, run:

```sh
uv run --locked python -m unittest discover -s tests -v
```

The integration tests load passing and failing apps into fresh workers. They check the browser scores and the Inspect verdict.
They require Docker and the prepared images. They use no Codex sign-in or model calls.

## Publish a run

Create a public [Hugging Face Static HTML Space](https://huggingface.co/new-space).
Publish only logs that you can share publicly.
Create a [fine-grained token](https://huggingface.co/settings/tokens) with write access to that Space.
Set these values in the runner's local `.env` file.

```dotenv
ANTA_HF_SPACE=owner/space-name
HF_TOKEN=your-token
```

Each evaluation requires `--name`. Inspect shows this name in the Tags column.
The runner publishes each successful evaluation to the public Space by default.
Use `--no-publish` to keep a named evaluation local.
The runner creates a separate directory for each evaluation under `logs/`.
Use `--log-dir` to select a different parent directory.

To retry an upload, pass the finished Inspect log to the publisher.

```sh
uv run --locked python publish.py logs/run-.../your-run.eval
```

The publisher prints a link to Inspect View on the Space's `hf.space` domain.
The Space's root page lists all published runs in Inspect View.
Each log has its own link. Later uploads keep earlier links and logs available.
If the upload fails, run the publish command again with the same log.
To rebuild the root page without publishing a run, use `uv run --locked python publish.py --refresh-index`.
The bundle contains the selected Inspect log, its viewer, the built apps, and source browsers.
The publisher changes app and source links in the bundled log to the Space URLs.
Keep the artifact directories until publication is complete.

## Isolation and limits

Each evaluation starts one signed-in Codex controller and one outbound proxy.
The controller reaches the proxy over a private Unix socket.
The proxy permits HTTPS and WebSockets to `chatgpt.com` and `auth.openai.com`.
The Docker host must be trusted. All samples share the signed-in account's Codex quota.

Each sample starts a fresh worker with one private tool connection to its Codex conversation.
The worker has loopback networking only. It gets a writable React and TypeScript app
and read-only Anta dependencies, docs, types, and source.
Anta source is available at `/opt/anta-source`.

The worker image installs React, React DOM, TypeScript, Vite, and the packed Anta package at build time.
Docker supplies those dependencies through a read-only volume. The worker has no host checkout mount.
A contextual task can supply app source from its starter’s `src/` directory. The runner copies grading scripts after the agent turn ends.
The grader integration tests load their own fixtures in separate workers.
