# Packed consumer examples

Each TSX file supplies the first example in its packaged component guide. The
package-docs generator inserts the file without changing its code. The example
exports a React component and imports the Anta bundle and styles.

Run `pnpm run build` and then `pnpm test:consumer-examples`. The test packs the
current build and installs it in a temporary Preact app with React compatibility.
It extracts the examples from the installed Markdown, builds the app, and checks
registration, styles, and interaction in Chrome. It also checks that the packed
type declarations point to the examples. Add a case to the runner when you add an
example, including an observable interaction or output.
