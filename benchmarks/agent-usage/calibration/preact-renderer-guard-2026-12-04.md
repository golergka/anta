# Preact renderer configuration experiment

The candidate adds `@antadesign/anta/preact` and documents it in the packaged
install guide. Its first render reports an Anta error if that entry lacks
renderer configuration. The shared `/bundle` bypasses this diagnostic.

- Candidate `f11dbed39b53820c845336b0c06ec90b66c92a0f`.
  [Candidate Inspect run](https://golergka-anta-benchmark.static.hf.space/runs/6acdebc77903d47297ffe06f799b14946f649d82b3fd231da5d302a081ceb4bc/index.html)
- Baseline `13108bb833006caaccc40bb1a9b5911513001add`.
  [Baseline Inspect run](https://golergka-anta-benchmark.static.hf.space/runs/c2f7e5ac14dc74df3d1dc396c57d8644ce7af4ed6a34198dd61811270a13bf70/index.html)

## Browser checks

Without `configure()`, the new entry reported the Anta error on the first render.
It also reported the error after an incomplete call or a call to the shared
entry. In the shared bundle control, a plain Preact render produced a blank page
or a generic hook error. Configured Preact and ordinary React each rendered a
styled Button and handled its click.

## Onboarding evaluation

The candidate ran seven onboarding samples at context level 0, with five fresh
epochs and up to six concurrent samples. Both runs used `gpt-5.6-luna` at low
effort and the same benchmark account. The prompts, developer instructions, and
graders matched. The runtime image was
`sha256:f0d3a49e09a50552d5fba51630bdacad97bab48aba09a016eac55e68037fbbca`.
All 35 attempts installed the candidate package.

| Sample | Baseline full passes | Candidate full passes |
| --- | ---: | ---: |
| `onboarding-faq` | 4/5 | 3/5 |
| `onboarding-install` | 5/5 | 5/5 |
| `onboarding-install-ci` | 5/5 | 5/5 |
| `onboarding-kiosk` | 3/5 | 0/5 |
| `onboarding-settings` | 5/5 | 5/5 |
| `onboarding-toolbar` | 3/5 | 4/5 |
| `onboarding-upload` | 5/5 | 5/5 |
| **Total** | **30/35** | **27/35** |

Four submissions imported the Preact entry. All four were toolbar submissions.
Each called `configure()` from that entry and passed. The fifth toolbar
submission failed because its Anta button lacked registration.

The graders recorded zero diagnostic hits. Transcript matches came from reads
of the package source or bundles. The browser controls establish that the
diagnostic works. The benchmark establishes which submissions chose the entry.

Inspect scored all 35 attempts with zero runner errors. Peak measured Docker
allocation growth was 571,968 KiB. The host reached the free-space threshold
after scoring and interrupted publication. A separate upload published the saved
run.

## Registration follow-up

The toolbar submission that failed with the new guard used the package root.
It configured Preact correctly, but it left the Button element unregistered.
The library follow-up tests registration in the shared JSX renderer. The saved
submission reported the missing registration. Adding the element import
restored click and Alt+S sign-out. The follow-up used a saved submission replay.
[Library experiment commit](https://github.com/golergka/anta/commit/0b7ba543)
