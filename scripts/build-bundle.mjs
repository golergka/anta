/** Build the explicit browser bundle and its stylesheet for package consumers. */

import { build } from 'esbuild'

await build({
  entryPoints: ['src/bundle.ts'],
  outfile: 'dist/bundle.js',
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: false,
  jsx: 'automatic',
  jsxImportSource: '@antadesign/anta',
  external: ['react'],
})
