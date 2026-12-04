import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { build } from 'esbuild'

const guideDirectory = 'docs/components'
const dist = resolve('dist')
const guidesOnly = process.argv.includes('--guides-only')
const { exports: packageExports } = JSON.parse(await readFile('package.json', 'utf8'))
const entryPoints = {}
const componentsByEntry = new Map()
const companions = {
  Tabs: ['TabPanel'],
  Menu: ['MenuItem', 'MenuGroup', 'MenuSeparator', 'MenuItemCopy'],
  Button: ['ButtonCopy'],
}

await mkdir(dist, { recursive: true })
for (const file of await readdir(guideDirectory)) {
  if (!file.endsWith('.md')) continue
  const slug = file.slice(0, -3)
  const name = slug === 'radio' ? 'RadioGroup' :
    slug.split('-').map(part => part[0].toUpperCase() + part.slice(1)).join('')
  const components = [name, ...(companions[name] ?? [])]
  const stem = `${slug}.component`
  const subpath = `component/${slug}`
  const exports = {
    types: `./dist/${stem}.d.ts`,
    worker: `./dist/${stem}.js`,
    browser: `./dist/${stem}.browser.js`,
    default: `./dist/${stem}.js`,
  }
  for (const [condition, path] of Object.entries(exports)) {
    if (packageExports[`./${subpath}`]?.[condition] !== path) {
      throw new Error(`Expected ${condition} export for ${subpath} to resolve to ${path}`)
    }
  }
  const source = await readFile(join(guideDirectory, file), 'utf8')
  const guide = source
    .replaceAll(/\]\((\.\.?\/[^)]+)\)/g, (_, path) => `](../${join(guideDirectory, path)})`)
    .replace(/^(# .+\n)/m, `$1\n\`\`\`tsx\nimport { ${components.join(', ')} } from '@antadesign/anta/${subpath}'\nimport '@antadesign/anta/bundle.css'\n\`\`\`\n`)
  await writeFile(join(dist, stem + '.md'), guide)
  if (guidesOnly) continue

  const declarations = components.map(component => `export * from './components/${component}.js'\n`).join('')
  const browser = components.map(component => `export { ${component} } from './browser/${component}.js'\n`).join('')
  await Promise.all([
    writeFile(join(dist, stem + '.d.ts'), declarations),
    writeFile(join(dist, stem + '.browser.js'), declarations + browser),
  ])
  entryPoints[stem] = `component-entry:${slug}`
  componentsByEntry.set(slug, declarations)
}

if (!guidesOnly) {
  await build({
    entryPoints,
    outdir: dist,
    chunkNames: 'component-chunks/[hash]',
    bundle: true,
    splitting: true,
    platform: 'node',
    format: 'esm',
    packages: 'external',
    target: 'es2022',
    plugins: [{
      name: 'anta-component-entries',
      setup(build) {
        build.onResolve({ filter: /^component-entry:/ }, ({ path }) => ({
          path: path.replace('component-entry:', ''),
          namespace: 'component-entry',
        }))
        build.onLoad({ filter: /.*/, namespace: 'component-entry' }, ({ path }) => ({
          contents: componentsByEntry.get(path),
          resolveDir: dist,
        }))
      },
    }],
  })
}
