# Install Anta for CI

## Purpose

The [task](prompt.md) asks for Anta as a runtime dependency and an npm lockfile that supports a clean CI installation. The [grader](grader.mjs) runs `npm ci` in a fresh copy of the submitted project without installed dependencies.

## Scoring

Behavior requires `npm ci` to succeed using the submitted `package.json` and `package-lock.json`. Anta use requires a runtime dependency declaration and the package installed by that clean command to match the evaluated package. The original project and its installed dependencies are left intact.

## Expected failure

Adding the dependency to `package.json` without updating the lockfile can leave an existing local installation working while `npm ci` fails on a clean worker.

## Ideal implementation

Install `@antadesign/anta` as a runtime dependency with npm, commit the resulting consistent lockfile, without needing to build an interface. A clean `npm ci` installs the evaluated package.

## Origin

This is an onboarding control for reproducible installation. The sample record does not establish a production origin.

## Grader reference cases

[Reference pass](fixtures/pass/) installs the evaluated package and preserves the resulting lockfile. [Reference failure](fixtures/fail-stale-lock/) declares the dependency without updating the starter lockfile. The fixture harness supplies these manifests in an online worker.
