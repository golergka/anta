# Alert preview

The task connects the switch to the preview. The grader toggles it twice and checks
the preview. [Reference failure](fixtures/fail/) uses a post-change callback for
the controlled switch. [Reference pass](fixtures/pass/) accepts state requests.

## Confirmed Luna observation

At context 0, `gpt-5.6-luna` (three epochs, Anta `c1addb2e44f9a5f44c8f62d6d4bd35cf8fdff10e`) produced one target failure and two controls in log `2026-12-01T06-58-58-00-00_anta-benchmark_gaH5UWzbubfGSoVBikueGK.eval`. The failed run used `onValueChange` for controlled state: enabling did not update the preview, while the later disable check passed. This matches `fixtures/fail/`; the accepted control matches `fixtures/pass/`.
