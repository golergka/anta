import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { build } from 'esbuild'

const entries = {
  Avatar: ['avatar'],
  Banner: ['banner', 'Button', 'Icon'],
  Box: ['box'],
  Breadcrumbs: ['breadcrumbs', 'ButtonCopy', 'Menu', 'MenuItemCopy'],
  Button: ['button', 'copy', 'Icon'],
  ButtonCopy: ['Button'],
  Calendar: ['calendar', 'Button', 'Menu', 'MenuItem', 'Tooltip'],
  Capture: ['capture'],
  Card: ['card', 'Title', 'Text', 'Icon'],
  Checkbox: ['checkbox', 'Icon'],
  Dialog: ['dialog', 'Button'],
  Expander: ['expander', 'Icon'],
  Icon: ['icon'],
  Input: ['input', 'Button', 'Icon'],
  InputAutocomplete: ['Input', 'Menu', 'MenuItem'],
  InputDate: ['input-date', 'Input', 'Calendar', 'InputTime'],
  InputTime: ['input-time', 'Button', 'Icon'],
  Loader: ['loader'],
  Menu: ['menu', 'Button'],
  MenuGroup: ['menu-group'],
  MenuItem: ['menu-item', 'checkbox', 'radio', 'switch', 'copy', 'Icon'],
  MenuItemCopy: ['MenuItem'],
  MenuSeparator: ['menu-separator'],
  Panel: ['panel'],
  Progress: ['progress'],
  RadioGroup: ['radio', 'radio-group', 'Icon'],
  Select: ['select', 'Input', 'Menu', 'MenuItem', 'MenuGroup', 'MenuSeparator', 'Tooltip'],
  SelectFaceted: ['select-faceted', 'Select', 'Tag'],
  Slider: ['slider'],
  Steps: ['steps', 'Tabs', 'Loader'],
  Switch: ['switch', 'Icon'],
  TabPanel: ['tabpanel'],
  Tabs: ['tab', 'tabs', 'TabPanel', 'Icon', 'Tooltip'],
  Tag: ['tag', 'Icon'],
  Text: ['text', 'Button', 'Tooltip'],
  Title: ['title', 'Tooltip'],
  Toaster: ['toaster', 'toast', 'Banner'],
  Tooltip: ['tooltip'],
}

function collectElements(component, elements) {
  for (const dependency of entries[component]) {
    if (dependency in entries) collectElements(dependency, elements)
    else elements.add(dependency)
  }
}

const manifest = JSON.parse(await readFile('package.json', 'utf8'))
const rootEntry = await readFile('src/index.ts', 'utf8')
const rootComponents = new Set(Array.from(
  rootEntry.matchAll(/from ['"]\.\/components\/(\w+)['"]/g),
  (match) => match[1],
))
if (rootComponents.size !== Object.keys(entries).length ||
    [...rootComponents].some((name) => !(name in entries))) {
  throw new Error('Direct component entries must cover the root component exports')
}

await mkdir('dist', { recursive: true })
const serverEntries = []
for (const component of Object.keys(entries)) {
  const name = component.replace(/(?<!^)[A-Z]/g, '-$&').toLowerCase()
  const file = name === 'toaster' ? 'toaster-component' : name
  const paths = {
    types: `./dist/${file}.d.ts`,
    'react-server': `./dist/${file}.js`,
    browser: `./dist/${file}.js`,
    default: `./dist/component-server/${file}.js`,
  }
  for (const [condition, path] of Object.entries(paths)) {
    if (manifest.exports[`./${name}`]?.[condition] !== path ||
        manifest.exports[`./dist/${file}.js`]?.[condition] !== path) {
      throw new Error(`Missing ${condition} export for ${name}: ${path}`)
    }
  }

  const elements = new Set()
  collectElements(component, elements)
  const imports = [
    'import "./tokens.css"',
    'import "./component-base.css"',
    ...Array.from(elements, (tag) => `import "./elements/a-${tag}.js"`),
  ]
  let exports = `export * from "./components/${component}.js"\n`
  let declaration = exports
  if (component === 'Tabs') {
    exports += 'export * from "./components/TabPanel.js"\n'
    declaration = exports
  }
  if (component === 'Toaster') {
    exports = 'export { Toaster } from "./components/Toaster.js"\nexport * from "./toaster.js"\n'
    declaration = [
      'export * from "./toaster.js"',
      'export type { ToasterProps, ToasterManager } from "./components/Toaster.js"',
      'export type Toaster = import("./toaster.js").Toaster',
      'export declare const Toaster: typeof import("./components/Toaster.js").Toaster',
      '',
    ].join('\n')
  }

  await Promise.all([
    writeFile(paths.browser, imports.join('\n') + '\n\n' + exports),
    writeFile(paths.types, declaration),
  ])
  serverEntries.push({ in: paths.browser, out: file })
}

const serverInputs = {
  name: 'server-component-entries',
  setup(build) {
    // Preserve the shared JSX configuration even when Node loads a server entry.
    build.onResolve({ filter: /(?:^|\/)jsx-runtime(?:\.js)?$/ }, () => ({
      path: '@antadesign/anta/jsx-runtime',
      external: true,
    }))
    // The generated entry loads styles and definitions only in the browser.
    build.onResolve({ filter: /\.css$|^\.\/elements\/a-.*\.js$/ }, () => ({
      path: 'side-effects',
      namespace: 'browser-only',
      sideEffects: false,
    }))
    build.onLoad({ filter: /.*/, namespace: 'browser-only' }, () => ({ contents: '' }))
  },
}

await build({
  entryPoints: serverEntries,
  outdir: 'dist/component-server',
  bundle: true,
  splitting: true,
  format: 'esm',
  platform: 'node',
  packages: 'external',
  target: 'es2022',
  plugins: [serverInputs],
})
