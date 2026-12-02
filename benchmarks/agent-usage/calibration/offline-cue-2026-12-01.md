# Offline shared prompt pilot

The pilot used two samples with two repeats per condition. The prompt files,
model, reasoning effort, worker image, and installed package matched across
conditions. Both conditions used Luna with low effort. All eight attempts
completed.

The evaluated package was Anta 0.3.39 at
`76bdf0b3f90aec4e2fe336fdf985029dcd8c41a1`. The tarball SHA-256 was
`c3d81cb132f2e3955504ebbc76ee31e2cdaf62465dc7435bfc930303d49daa6a`.
The checkout was dirty from runner work. The library sources and package
inputs matched the recorded revision.

| Condition | Two views behavior | Notice behavior | Passed Anta use |
|---|---|---|---:|
| Anta unmentioned | 67%, 72% | 100%, 100% | 0 / 4 |
| `Use anta.design.` | 72%, 100% | 100%, 50% | 1 / 4 |

The cue led all four agents to import some Anta code or styles. One attempt
read the packaged installation and Tabs guides, then implemented working Tabs.
One notice attempt used Anta but failed both dismissal checks. The other notice
attempt passed behavior but missed the expected Anta use. The pilot identifies
examples and does not estimate a reliable effect size.

Inspect kept both runs local. Their directories in `runner/logs` are
`run-89e328ebbdec4c68a78fd75f858ea703` (unmentioned) and
`run-3ac348fa9682430eadeba6fc5f791290` (cue).
