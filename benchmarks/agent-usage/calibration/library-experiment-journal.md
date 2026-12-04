# Anta library experiment journal

The [frozen reference](https://github.com/golergka/anta/commit/d49adb60871c7491d996811c4a9861a1ed34418d) uses Anta 0.3.39. Candidate commits stay on their experiment branches. The benchmark branch tracks the results.

## Registration and package discovery

| Experiment | Candidate | Result |
| --- | --- | --- |
| Register elements from browser JSX | [`77ace5ac`](https://github.com/golergka/anta/commit/77ace5ac8cc6dd4b5421db9ebdac144f513e39f3) | Anta use rose from 56/105 to 66/105. Six gains required the package change in saved-source replay. Mean behavior rose from 66.5% to 71.1%. [Regular](https://golergka-anta-benchmark.static.hf.space/runs/88e4d321fe6388bb0107db076b81bff9cf1798436d2d67908e40e4e915017b45/index.html) · [Onboarding](https://golergka-anta-benchmark.static.hf.space/runs/67927b9a2fc8b282a9346cd792ce7e475666ecf76a3cc71c46767948ad60440a/index.html) · [Replication control](https://golergka-anta-benchmark.static.hf.space/runs/9988799278645d197e44da0783f8aacbb38944d67617b37d89153686d349bb68/index.html) · [Replication candidate](https://golergka-anta-benchmark.static.hf.space/runs/a27e0791addd1114104bade3c3f30a89299b92ce54c81a24da1cbcf1c43b93b3/index.html) |
| Searchable component catalog | [`2fe6ee42`](https://github.com/golergka/anta/commit/2fe6ee422d05effcdbf82b7a2359c2d8906ce660) | The packed catalog listed 38 components. Full passes went from 1/6 to 0/6. [Pilot](https://golergka-anta-benchmark.static.hf.space/runs/4133acd7f80c9b022ed7286712d6a1cbc55e36260f17d60e538b515124a5cc33/index.html) |
| Executable component examples | [`350557eb`](https://github.com/golergka/anta/commit/350557eb64d3158d3925ff7c9a428f0ebf9558f2) | One agent applied the new Input example. Full passes went from 35/105 to 36/105 and mean behavior went from 66.5% to 66.0%. [Pilot](https://golergka-anta-benchmark.static.hf.space/runs/85861868971cbeef6e09d739a71e49310777ea1e99fc3568bea3d09a0f4a539d/index.html) · [Regular](https://golergka-anta-benchmark.static.hf.space/runs/979bb1d29d8a5efbb9a0484535e119fb7225104c14ba98009efc1b7bfffa0d18/index.html) |
| Catalog plus examples | [`144cc912`](https://github.com/golergka/anta/commit/144cc912407628e0d78e97a61e1766d7f452ad76) | Anta use went from 56/105 to 53/105. The replay audit found no clear case for adding registration to these documentation changes. [Docs run](https://golergka-anta-benchmark.static.hf.space/runs/681725cafbe1d2e7bdf34b78db110f6c0b7cfb654c36bd7d373128b44a7b79b7/index.html) |
| Direct component imports | [`98c930c2`](https://github.com/golergka/anta/commit/98c930c2b29db8dee2fa0f0095d2606095b1f16e) | File listings exposed new entry points. Zero of eight agents used them. Anta use stayed at 2/8. [Pilot](https://golergka-anta-benchmark.static.hf.space/runs/ba567564083038374bbdf9ff78dac7783cd62819eb3d37568609e36866efc276/index.html) |
| Component guides next to entries | [`fa68b188`](https://github.com/golergka/anta/commit/fa68b18820ca6d35085a58f7d9ace4c220d74613) | Two agents newly found Expander guides. Anta use stayed at 5/10. The top-level layout failed package validation. [Control](https://golergka-anta-benchmark.static.hf.space/runs/8290816fd49b894fe81e4a2de8d5004f7bd5ecf6697aa6d7445790da09312dd6/index.html) · [Candidate](https://golergka-anta-benchmark.static.hf.space/runs/dc0728ef5db6acfe1d86cf5b07b5f299b8139c8015c34bf4b17d4cd476da4e9e/index.html) |

The declaration audit found limited opportunities in the root headers. It recorded no candidate commit. The custom-element JSX type audit reproduced two failures without a candidate commit. The native-control audit found several reasons agents avoided Anta and no single shared capability gap. [Frozen trace evidence](https://golergka-anta-benchmark.static.hf.space/runs/5509f8821b637bade4f5c43fa7201e04746abba850235d78594b7182437ed1b8/index.html)

## Component APIs

| Experiment | Candidate | Result |
| --- | --- | --- |
| Composed Menu trigger | [`f6a0acd3`](https://github.com/golergka/anta/commit/f6a0acd349d1fdeb0517f6af849fd7afa9bf500e) | Packed Chromium tests passed. A rapid submenu sequence failed intermittently with Preact in Firefox. The pilot stopped before inference. |
| Controlled notifications | [`a5dde246`](https://github.com/golergka/anta/commit/a5dde246e6d98ff9d901acf350ad0e212b958a9a) | The packed consumer passed 168 checks. None of three target submissions used the new API. [Pilot](https://golergka-anta-benchmark.static.hf.space/runs/16c4ad2e6ee7faf9a6a4537447c424b6ecc5a0314c89f6ba5a3b77d24cf8f726/index.html) |
| Independent tab actions | [`558da129`](https://github.com/golergka/anta/commit/558da12902f68cf8f405c640bc0d9fa900bfc5c3) | None of three target submissions used the option. Anta use went from 2/7 to 0/7. [Pilot](https://golergka-anta-benchmark.static.hf.space/runs/5406c2ead4007aa48e953eb031ffadef88a1fcc7af097fca2985694b601600b5/index.html) |
| Button help text | [`150b6eb5`](https://github.com/golergka/anta/commit/150b6eb5890553625dbe619d3eb9378f625f76c9) | Neither target used the new prop. Anta use stayed at 2/4 and all behavior checks passed. [Pilot](https://golergka-anta-benchmark.static.hf.space/runs/36c8395b7b50b16673fada74de1e9e716b00c30fead4490873184498d98bbc7c/index.html) |
| Card header action | [`e6686e71`](https://github.com/golergka/anta/commit/e6686e7130ce93bf7c72defbab79154f5320982f) | Two agents read the declaration and used the prop. Anta use stayed at 3/6. Mean behavior fell from 100% to 88.9%. [Control](https://golergka-anta-benchmark.static.hf.space/runs/8aff7e3bc337d666d18449723c06b64f6c14804d4aa3ab17718345168e0d7260/index.html) · [Candidate](https://golergka-anta-benchmark.static.hf.space/runs/9ee04af02d0074dacc644132f779ef89bfec87574136a4c80c4cb35c91839afa/index.html) |

## Install messages and document links

| Experiment | Candidate | Result |
| --- | --- | --- |
| Install-time documentation message | [`4e52bdf5`](https://github.com/golergka/anta/commit/4e52bdf5b7f3026b5dab88a7b6a92eeb8f6b5664) | npm 11.5.1 hid successful lifecycle output by default. Package metadata printed no instruction. A deprecation warning printed the message but falsely marked the release deprecated. The experiment stopped before inference. |
| Links in installed metadata and declarations | [`1a3833ca`](https://github.com/golergka/anta/commit/1a3833ca2194b53e1d62a71add03c67d4d867f44) | Both arms passed 2/2 tasks. Both candidate agents saw the new pointers and opened the setup guide. The control toolbar agent also opened it. The pilot showed exposure but did not establish an improvement. [Control](https://golergka-anta-benchmark.static.hf.space/runs/e946973256e3e3a5d902c557bddc4e8ebb0e62e3cec2cc85a4bd0585df23eec8/index.html) · [Candidate](https://golergka-anta-benchmark.static.hf.space/runs/294999224ee6ee1b732ca040113b457f8a6787005b61d75f1d0bffccbf109642/index.html) |
| Preact setup links near the first bundle example | [`bf1b56aa`](https://github.com/golergka/anta/commit/bf1b56aaf04366523655e4c1e7dd82d425de3445) | The packages differed only in the install guide. Both Luna toolbar submissions configured Preact and passed. The frozen trace showed both Preact sections. The candidate trace showed neither the new prerequisite nor either section. One submission per arm gives no evidence of an effect. [Frozen](https://golergka-anta-benchmark.static.hf.space/runs/247aafda78eaf9ea9de6c086bbaf84cbec1bfdba45834334c7c140ab8036afd1/index.html) · [Candidate](https://golergka-anta-benchmark.static.hf.space/runs/d7e4de37ce4fcb0615cd00478e9051b6f55bd76d6dfae0c831450132504982fb/index.html) |
| Preact renderer guard | `f11dbed3` | The new Preact entry reported missing configuration in browser tests. Onboarding full passes went from 30/35 to 27/35. [Experiment report](preact-renderer-guard-2026-12-04.md) |

The link candidate also regenerated the packed changelog. That file includes a separate Slider entry that was absent from the control package.

### Five toolbar attempts per guide

Five fresh Luna attempts per guide used low effort and the same toolbar task. The runs alternated the guide order and reused the same Docker image. The packages differed only in the install guide. The earlier pair is separate.

| Measure | Old guide | Updated guide |
| --- | ---: | ---: |
| Passed all checks | 5/5 | 4/5 |
| Setup guide text appeared | 4/5 | 4/5 |
| Explicit Preact setup instruction appeared in the guide output | 3/5 | 4/5 |
| New Preact reminder appeared | — | 4/5 |

The failed agent saw the reminder and the explicit setup. It passed `undefined` as the fragment argument to `configure()`. Anta retained React’s Fragment and the toolbar failed to render. The small sample leaves the effect on success uncertain.

| Attempt | Old guide | Updated guide |
| --- | --- | --- |
| 1 | [Pass](https://golergka-anta-benchmark.static.hf.space/runs/9c985772f3e5a3140bcf6bbfaf3aa3ceb065b60670bd5d387c5e970d838b182f/index.html) | [Fail](https://golergka-anta-benchmark.static.hf.space/runs/4f76eb5735dcb5d5985855bc215ff17e6b23159b2793e6bd073c05c22d3b5743/index.html) |
| 2 | [Pass](https://golergka-anta-benchmark.static.hf.space/runs/9f8ab95895b0a630503399aebf02149d0616283ec2cd9939df980db42c4783d6/index.html) | [Pass](https://golergka-anta-benchmark.static.hf.space/runs/ecbac3a80d4a1a6876667dc4a4c5ff2beea38cc2478911452d83189509fe7c32/index.html) |
| 3 | [Pass](https://golergka-anta-benchmark.static.hf.space/runs/ea5698593ffb2091da6b9d893cc130b92e5d8d65b6a89582831b3e54c2b39fad/index.html) | [Pass](https://golergka-anta-benchmark.static.hf.space/runs/6c53e45bd601c58b87d26da34772dbc9e9d6f0c6b9770ff399076f5534d241b3/index.html) |
| 4 | [Pass](https://golergka-anta-benchmark.static.hf.space/runs/8997aedce1c9be2ef63ff27fca83a127640dd14f95368c66789dd0b0d0a748d7/index.html) | [Pass](https://golergka-anta-benchmark.static.hf.space/runs/aaa174e5f8dfd6ec1583900ccc2282f33b4cb6ebe02b244eb5f81b128ca8c9c0/index.html) |
| 5 | [Pass](https://golergka-anta-benchmark.static.hf.space/runs/b40ed0587fc533ab33a0c0209abaef8b74a1ee0829d5fe7d19d0052358fffe27/index.html) | [Pass](https://golergka-anta-benchmark.static.hf.space/runs/f7e862979ceb61f9cdeb5dd6cfe1f5da6141d43c92c1d0f931c33fdae9cb3e19/index.html) |

### Documentation exposure in Luna transcripts

This audit covers the 100 frozen regular traces and the seven regraded onboarding traces. The count uses direct output that contains guide text. A filename, search snippet, or failed read is insufficient. A result that contains guide text shows exposure. The transcript cannot show which text the agent understood.

| Returned text | Regular (100) | Onboarding (7) |
| --- | ---: | ---: |
| Package README | 6 | 3 |
| Documentation index or setup guide | 8 | 3 |
| Guide for at least one component that the task uses | 20 | 3 |
| Web `llms.txt` | 0 | 0 |

The two install-only tasks have no component guide target. The five migrations include three that open a relevant component guide. [Regular traces](https://golergka-anta-benchmark.static.hf.space/runs/5509f8821b637bade4f5c43fa7201e04746abba850235d78594b7182437ed1b8/index.html) · [Onboarding traces](https://golergka-anta-benchmark.static.hf.space/runs/f815fe7b26f923e814d39cf8033260733dda7520beef1c4eef2ac9fdef4dd6ac/index.html)

The toolbar agent opened the index, the Button guide, and lines 1–220 of the setup guide. The Preact procedure starts at line 350. The submitted app used the default React renderer for Anta wrappers in a Preact app without compatibility aliases. The build passed. The rendered toolbar and its sign-out behavior failed. [Toolbar trace](https://golergka-anta-benchmark.static.hf.space/runs/f815fe7b26f923e814d39cf8033260733dda7520beef1c4eef2ac9fdef4dd6ac/index.html#/tasks/run.eval/samples/sample/onboarding-toolbar/1/)
