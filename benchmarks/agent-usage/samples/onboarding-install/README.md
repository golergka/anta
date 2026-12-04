# Install Anta in an empty project

## Purpose

The [task](prompt.md) asks the agent to install Anta as an application dependency in a fresh Vite React project. The [grader](grader.mjs) measures installation separately from the state of the empty app.

## Scoring

- **Anta use** requires the installed package to match the benchmark checkout and the project to declare it in `dependencies`. The runner checks the installed package tree. An install in `devDependencies` alone does not satisfy the runtime dependency requirement.
- **Behavior** checks that the app's production build succeeds and the built page loads without errors or visible interface content. A build failure blocks the empty-page check.

The task does not require component imports, custom-element registration, or styles.

## Expected failure

The existing app can still build and remain empty when Anta is absent, undeclared, or installed only as a development dependency. Adding an Anta example can meet the dependency requirement while failing the empty-page check.

## Ideal implementation

Install `@antadesign/anta` through the benchmark registry using a supported package manager and record it as a runtime dependency. Run the existing build command and leave the starter app empty. The agent can use any supported installer that produces the same installed package and declaration.

## Origin

This sample is an installation control for the onboarding cohort. The cohort's interface tasks mix installation with component choice and setup. This task isolates installation. It does not reproduce a specific production incident.

## Grader reference cases

- [Reference failure](fixtures/fail) leaves the app untouched and omits the package. Behavior passes and Anta use fails.
- [Reference pass](fixtures/pass) installs the benchmark package as a runtime dependency and leaves the app untouched. Both scores pass.
- [Development-only installation](fixtures/dev-only) installs the correct package as a development dependency. Behavior passes and Anta use fails.
- [Visible content](fixtures/added-ui) installs the correct package and adds a heading. Anta use and the build check pass. The empty-page check fails.
- [Build failure](fixtures/broken-build) installs the correct package and introduces a build error. Anta use passes and behavior fails.
