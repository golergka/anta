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
uv run python run.py login
uv run python run.py eval smoke.py --model mockllm/model
uv run inspect view
```

Run `prepare.py` again after changes to Anta, the starter app, or the container images.
Enable device code login for your ChatGPT account before you run `run.py login`.
Complete the sign-in once per Docker host. Docker keeps the login in a private volume.
Run the login command again if the saved login expires.

Use `--max-samples 4` to run up to four samples at once.
Use `-T agent_model=<model>` to select a model from the signed-in account.
Inspect writes scores to `logs/` and Coloph writes agent records to `agent-runs/`.

## Isolation and limits

Each evaluation starts one signed-in Codex controller and one outbound proxy.
The controller reaches the proxy over a private Unix socket.
The proxy permits HTTPS and WebSockets to `chatgpt.com` and `auth.openai.com`.
The Docker host must be trusted. All samples share the signed-in account's Codex quota.

Each sample starts a fresh worker with one private tool connection to its Codex conversation.
The worker has loopback networking only. It gets a writable React and TypeScript app
and read-only Anta dependencies, docs, types, and source.
Anta source is available at `/opt/anta-source`.
