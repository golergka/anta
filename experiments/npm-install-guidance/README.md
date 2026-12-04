# npm install guidance experiment

Result: no suitable package-only install message passed this experiment. Stop before
model inference. The test does not change Anta or the benchmark.

## Method

On December 4, 2026, Node 24.5.0 and npm 11.5.1 ran on macOS. An independent
`npm install @antadesign/anta` resolved version 0.3.40. Its output contained no
guidance. Its stdout was:

```text
added 8 packages, and audited 9 packages in 2s

found 0 vulnerabilities
```

Its stderr was empty. The packed cases used the published 0.3.39 tarball:

```text
sha512-ZC7soqYuct4NWgjAyvsNBjS/wB2RUNNFJ+ihMTrjKEqkqR1xmKdc+MltLn2B8ZueKkaPQ13qXKE5e6+TZN/Zyg==
```

The script unpacks that tarball and creates separate variants. The metadata
variant puts the instruction in `description`, `homepage`, and `funding`. The
lifecycle variant prints the instruction to stdout and stderr in `postinstall`.
It also writes a marker to prove that the script ran. The deprecation variant
sets the manifest `deprecated` field to the instruction. Each case uses a fresh
consumer directory. A packed wrapper exercises a transitive dependency. The
`npm ci` cases generate a lockfile with scripts disabled before the install.
The script uses empty npm user and global configuration files and clears npm
configuration environment variables. Peer dependencies still come from the npm
registry. The JSON transcript records stdout and stderr separately.

## Results

| Variant | Direct install | `npm ci` | Transitive install | Ignored scripts |
| --- | --- | --- | --- | --- |
| Metadata | No instruction | No instruction | No instruction | No instruction |
| Lifecycle | Script ran; no instruction | Script ran; no instruction | Script ran; no instruction | Script did not run |
| Deprecation | Warning with instruction | Warning with instruction | Warning with instruction | Warning with instruction |

The foreground lifecycle control printed the instruction. It requires the
consumer to pass `--foreground-scripts`. npm documents that foreground scripts
are off by default and that `--ignore-scripts` disables package scripts.
See [npm install configuration](https://docs.npmjs.com/cli/v11/commands/npm-install/).

The funding field produced only a count and an `npm fund` prompt. It did not
print the URL. The consumer must run another command to see funding URLs. See
[npm package metadata](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/).
The homepage and description did not appear in the install output.

npm emitted a deprecation warning from the modified tarball. That warning is a
real channel, including with scripts disabled. It marks the version as
unsupported and is misleading for a supported package. npm also supports
registry deprecation, which changes registry state and conveys the same warning.
See [npm deprecate](https://docs.npmjs.com/cli/v11/commands/npm-deprecate/)
and [npm's deprecation guidance](https://docs.npmjs.com/deprecating-and-undeprecating-packages-or-package-versions/).
The warning did not appear on an already-installed repeat or with `--loglevel=error`.
No registry version was deprecated for this experiment.

These results cover one npm version and fresh tarball installs. They do not
prove behavior for every npm version, package manager, configuration, registry,
or terminal. The transcript records the actual cases and output. No benchmark
run, model inference, Docker use, or publication occurred. The requested paired
pilot depended on a suitable consumer channel, which this experiment did not find.

## Reproduce

Run these commands from the repository root:

```sh
mkdir -p /tmp/anta-npm-guidance
npm pack @antadesign/anta@0.3.39 --ignore-scripts --pack-destination /tmp/anta-npm-guidance
node experiments/npm-install-guidance/run.mjs /tmp/anta-npm-guidance/antadesign-anta-0.3.39.tgz > /tmp/anta-npm-guidance/results.json
```

The test requires network access for peer dependencies. It leaves its temporary
consumer directories in the system temporary directory for inspection.
