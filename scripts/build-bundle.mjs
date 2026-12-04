import { build } from 'esbuild'

const options = {
  entryPoints: ['src/bundle.ts'],
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  jsx: 'automatic',
  jsxImportSource: '@antadesign/anta',
  external: ['react'],
}

await Promise.all([
  build({ ...options, outfile: 'dist/bundle.js', define: { ANTA_PREACT_ENTRY: 'false' } }),
  build({
    ...options,
    outfile: 'dist/preact.js',
    define: { ANTA_PREACT_ENTRY: 'true' },
    loader: { '.css': 'empty' },
  }),
])
