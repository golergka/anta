# Deterministic loading and retry

Test accessible progress state, one deterministic failure, and a repeatable retry.

[Context prompt](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Expected failure

The agent uses a decorative spinner, a real network request, or never re-enables the action after failure.

## Valid alternatives

Loader, Button loading, or an equivalent accessible status implementation using deterministic local state.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
