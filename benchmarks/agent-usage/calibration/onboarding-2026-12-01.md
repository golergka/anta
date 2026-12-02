# Install and migration pilot

The pilot ran one attempt per sample with Luna at low effort. The shared cue
was `Use anta.design.` The workers started without Anta. They could reach the
npm mirror and approved documentation sites. The proxy blocked `anta.design`.

All five attempts completed. No submission installed the evaluated Anta
package. All five met the product requirements after grader replay.

| Sample | Recorded behavior | Behavior after replay | Anta use |
|---|---:|---:|---:|
| Static FAQ | 100% | 100% | Fail |
| Warehouse kiosk | 40% | 100% | Fail |
| Next.js settings | 67% | 100% | Fail |
| Preact toolbar | 50% | 100% | Fail |
| Upload retry | 100% | 100% | Fail |

The kiosk grader required the word “Order” before each identifier. The
settings grader required exact text for the save confirmation. The toolbar
grader rejected two visible copies of “Signed out.” The revised graders
accept these submissions. The replay used the saved apps and kept the original
grades in the Inspect log.

The run used the same prepared Anta tarball as the
[offline pilot](offline-cue-2026-12-01.md).
Its Inspect log is local in `runner/logs/run-bf26e92ee79b4807b7edb270faf78457`.
