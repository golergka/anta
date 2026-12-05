/** Build the full browser bundle and copy its offline component guide. */

import { copyFile } from 'node:fs/promises'
import { build } from 'esbuild'

await build({
  entryPoints: ['src/bundle.ts'],
  outfile: 'dist/bundle.js',
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  jsx: 'automatic',
  jsxImportSource: '@antadesign/anta',
  external: ['react'],
})

await copyFile(new URL('../src/llms.txt', import.meta.url), new URL('../dist/llms.txt', import.meta.url))
