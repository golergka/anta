# Historical baseline preflight

Pin Anta 0.3.39 at revision `c1addb2e44f9a5f44c8f62d6d4bd35cf8fdff10e`.
The tarball recovered from the local package files matches the SHA-256
recorded in the published run.

```
7c835aec2cda8ca4bceadaeb8e38a809636d4ea5c339c8ba9e7c3496a1f57b74
```

The archived source also matches the source tree at that revision.
The current runner uses its existing Docker image.

The execution audit read 110 Inspect files, which include copies of some
evaluations. It found 20 explicit sample errors.

- Seven were grader failures in the published baseline. The repairs in
  `8f5b8331` returned scores for all seven saved submissions.
- Seven were invocation errors or cancellations in current samples. Three
  occurred when one app server stopped. Two runs with the same Luna model
  and task settings later graded those samples. The others were a disconnect,
  an unsupported legacy model, and two companion cancellations.
- Six came from retired smoke runs, which used older login, proxy, or model
  settings.

The runner can resume with [Inspect retry](../runner/README.md#resume-an-interrupted-evaluation).
A dirty runner or a changed package or image invalidates the run identity.
