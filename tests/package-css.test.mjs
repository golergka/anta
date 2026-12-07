// Verify the public package exports, their side effects, and the emitted CSS.
import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { build } from 'esbuild'

const root = fileURLToPath(new URL('../', import.meta.url))

function bundleImports(paths) {
  return bundleSource(paths.map(path => `import '${path}'`).join('\n'))
}

function bundleSource(contents, conditions, platform) {
  return build({
    stdin: {
      contents,
      resolveDir: root,
    },
    bundle: true,
    conditions,
    platform,
    write: false,
    outfile: 'consumer.js',
    format: 'esm',
    minify: true,
    metafile: true,
  })
}

test('consumers can import every shipped element stylesheet through package exports', async () => {
  const files = (await readdir(new URL('../dist/elements/', import.meta.url)))
    .filter(file => file.endsWith('.css'))
  assert.ok(files.length > 0)

  const result = await bundleImports(files.map(file => `@antadesign/anta/elements/${file}`))
  const stylesheets = Object.keys(result.metafile.inputs).filter(path => path.endsWith('.css'))
  assert.equal(stylesheets.length, files.length)
  assert.ok(result.outputFiles.find(file => file.path.endsWith('.css')))
})

test('the complete JSX API resolves to one declarative entry across runtimes', async () => {
  const routes = [
    { platform: 'browser' },
    { platform: 'browser', conditions: ['worker'] },
    { platform: 'node' },
    { platform: 'node', conditions: ['react-server'] },
  ]
  const contents = `
    export * from '@antadesign/anta'
    export * as components from '@antadesign/anta/components'
  `
  const entries = await Promise.all(routes.map(({ conditions, platform }) =>
    bundleSource(contents, conditions, platform)))
  for (const result of entries) {
    assert.deepEqual(result.metafile.inputs['<stdin>'].imports.map(entry => entry.path), [
      'dist/index.js', 'dist/index.js',
    ])
    const inputs = Object.keys(result.metafile.inputs)
    assert.deepEqual(inputs.filter(path => path.endsWith('.css')), [])
    assert.deepEqual(inputs.filter(path => /dist\/elements\/a-[^.]+(?:\.impl)?\.js$/.test(path)), [])
    assert.ok(!result.outputFiles.some(file => file.path.endsWith('.css')))
  }
})

test('Node can import the JSX API without a resolver or browser globals', async () => {
  const root = await import('@antadesign/anta')
  const components = await import('@antadesign/anta/components')
  const runtime = await import('@antadesign/anta/jsx-runtime')
  const { Button } = await import('@antadesign/anta/components/Button')
  const { Button: explicitButton } = await import('@antadesign/anta/components/Button.js')
  const { Select } = await import('@antadesign/anta/components/Select')
  const { Select: explicitSelect } = await import('@antadesign/anta/components/Select.js')

  assert.equal(root.Button, Button)
  assert.equal(components.Button, Button)
  assert.equal(explicitButton, Button)
  assert.equal(root.Select, Select)
  assert.equal(explicitSelect, Select)
  assert.equal(root.configure, runtime.configure)
  assert.equal(Button({ label: 'Continue' }).type, 'a-button')
})

test('deep JSX imports stay renderer-only in browsers and workers', async () => {
  const contents = `
    export { Button } from '@antadesign/anta/components/Button'
    export { Select } from '@antadesign/anta/components/Select.js'
  `
  for (const conditions of [['browser'], ['worker']]) {
    const result = await bundleSource(contents, conditions)
    const inputs = Object.keys(result.metafile.inputs)
    assert.ok(inputs.includes('dist/components/Button.js'))
    assert.ok(inputs.includes('dist/components/Select.js'))
    assert.deepEqual(inputs.filter(path => path.endsWith('.css') || path.includes('.impl.js')), [])
    assert.equal(result.outputFiles.length, 1)
  }
})

test('deep component CSS entries and Select aliases keep their shipped paths', async () => {
  const result = await bundleImports([
    '@antadesign/anta/components/Breadcrumbs.css',
    '@antadesign/anta/components/Steps.css',
    '@antadesign/anta/components/Select.css',
    '@antadesign/anta/components/select.css',
    '@antadesign/anta/components/select-parts.css',
  ])
  const styles = Object.keys(result.metafile.inputs).filter(path => path.endsWith('.css')).sort()
  assert.deepEqual(styles, [
    'dist/components/Breadcrumbs.css',
    'dist/components/Select.css',
    'dist/components/Steps.css',
  ])
})

test('browser JSX shares its component API and renders with an untouched registry', async () => {
  const result = await bundleSource(`
    import { createElement } from 'react'
    import { Button, Title, Toaster, Tooltip } from '@antadesign/anta'
    import { Toaster as RendererToaster, Tooltip as RendererTooltip } from '@antadesign/anta/components'
    import { Button as StandaloneButton } from '@antadesign/anta/components/Button'
    globalThis.components = { Button, Title, Toaster, Tooltip, RendererToaster, RendererTooltip, StandaloneButton, createElement }
  `)
  const javascript = result.outputFiles.find(file => file.path.endsWith('.js')).text
  assert.equal(result.outputFiles.length, 1)
  const registryCalls = []
  const context = {
    HTMLElement: class {},
    customElements: {
      get: tag => { registryCalls.push(['get', tag]) },
      define: tag => { registryCalls.push(['define', tag]) },
    },
  }
  runInNewContext(javascript, context)
  const { Button, Title, Toaster, Tooltip, RendererToaster, RendererTooltip, StandaloneButton, createElement } = context.components

  assert.equal(Button, StandaloneButton)
  assert.equal(Tooltip, RendererTooltip)
  assert.equal(Toaster, RendererToaster)
  assert.equal(Toaster.manager, RendererToaster.manager)

  const button = Button({ icon: 'star', children: createElement(Tooltip, null, 'Description') })
  assert.equal(button.type, 'a-button')
  assert.equal(button.props['aria-label'], 'star')
  const title = Title({ children: 'Heading', truncate: 1 })
  assert.equal(title.type, 'a-title')
  assert.equal(title.props.children[1].type, Tooltip)
  assert.deepEqual(registryCalls, [])
})

const composedStyles = {
  'a-breadcrumbs': ['Breadcrumbs.css', /a-breadcrumbs/],
  'a-steps': ['Steps.css', /a-steps/],
  'a-input-date': ['InputDate.css', /a-input-date-time-container/],
  'a-select': ['Select.css', /a-select-chevron/],
  'a-select-faceted': ['Select.css', /a-select-faceted-summary/],
}

for (const [entry, [stylesheet, selector]] of Object.entries(composedStyles)) {
  test(`${entry} loads its layout CSS without registering or importing browser elements`, async () => {
    const result = await bundleImports([`@antadesign/anta/elements/${entry}`])
    const inputs = Object.keys(result.metafile.inputs)
    assert.deepEqual(inputs.filter(path => path.endsWith('.css')).sort(), [
      `dist/components/${stylesheet}`,
      ...(entry === 'a-select' ? ['dist/elements/a-select.css', 'dist/elements/a-menu-item-typography.css', 'dist/elements/a-menu-group-typography.css'] : []),
    ].sort())
    assert.equal(result.outputFiles.find(file => file.path.endsWith('.js')).text.trim(), '')
    assert.match(result.outputFiles.find(file => file.path.endsWith('.css')).text, selector)
  })
}

test('Select and SelectFaceted share one layout stylesheet', async () => {
  const result = await bundleImports([
    '@antadesign/anta/elements/a-select',
    '@antadesign/anta/elements/a-select-faceted',
  ])
  const cssInputs = Object.keys(result.metafile.inputs).filter(path => path.endsWith('.css'))
  assert.deepEqual(cssInputs.sort(), ['dist/components/Select.css', 'dist/elements/a-menu-group-typography.css', 'dist/elements/a-menu-item-typography.css', 'dist/elements/a-select.css'])
})

test('native select CSS loads independently of the composed layout and JavaScript', async () => {
  const result = await bundleImports(['@antadesign/anta/elements/a-select.css'])
  assert.deepEqual(Object.keys(result.metafile.inputs).filter(path => path.endsWith('.css')).sort(), ['dist/elements/a-menu-group-typography.css', 'dist/elements/a-menu-item-typography.css', 'dist/elements/a-select.css'])
  assert.equal(result.outputFiles.find(file => file.path.endsWith('.js')).text.trim(), '')
  const css = result.outputFiles.find(file => file.path.endsWith('.css')).text
  assert.match(css, /select\[data-anta\]/)
  assert.doesNotMatch(css, /a-select-field/)
})

test('native select styles remain available through Select, Input CSS, and the full bundle', async () => {
  for (const entry of ['elements/a-select', 'elements/a-input.css', 'bundle.css']) {
    const result = await bundleImports([`@antadesign/anta/${entry}`])
    assert.match(result.outputFiles.find(file => file.path.endsWith('.css')).text, /select\[data-anta\]/, entry)
    if (entry === 'elements/a-input.css') {
      assert.ok(!Object.keys(result.metafile.inputs).some(path => path.startsWith('dist/components/')),
        'Input must not pull in composed Select styles')
    }
  }
})

test('reset and bundle aliases resolve to their canonical stylesheets without duplication', async () => {
  const [canonical, combined] = await Promise.all([
    bundleImports(['@antadesign/anta/reset.css', '@antadesign/anta/bundle.css']),
    bundleImports([
      '@antadesign/anta/reset.css',
      '@antadesign/anta/dist/reset.css',
      '@antadesign/anta/bundle.css',
      '@antadesign/anta/dist/bundle.css',
    ]),
  ])
  assert.deepEqual(combined.metafile.inputs['<stdin>'].imports.map(entry => entry.path), [
    'dist/reset.css', 'dist/reset.css', 'dist/bundle.css', 'dist/bundle.css',
  ])
  assert.equal(
    combined.outputFiles.find(file => file.path.endsWith('.css')).text,
    canonical.outputFiles.find(file => file.path.endsWith('.css')).text,
  )
})

test('the previous Select stylesheet import resolves to the canonical stylesheet without duplication', async () => {
  const result = await bundleImports([
    '@antadesign/anta/components/Select.css',
    '@antadesign/anta/components/select.css',
    '@antadesign/anta/components/select-parts.css',
  ])
  assert.deepEqual(Object.keys(result.metafile.inputs).filter(path => path.endsWith('.css')), ['dist/components/Select.css'])
  assert.match(result.outputFiles.find(file => file.path.endsWith('.css')).text, /a-select-chevron/)
})

test('the elements barrel retains every composed layout stylesheet', async () => {
  const result = await bundleImports(['@antadesign/anta/elements'])
  const layouts = Object.keys(result.metafile.inputs).filter(path => path.startsWith('dist/components/') && path.endsWith('.css'))
  assert.deepEqual(layouts.sort(), [
    'dist/components/Breadcrumbs.css',
    'dist/components/InputDate.css',
    'dist/components/Select.css',
    'dist/components/Steps.css',
  ])
})

test('Title and Tag element entries include only their CSS and no registration code', async () => {
  const result = await bundleImports([
    '@antadesign/anta/elements/a-title',
    '@antadesign/anta/elements/a-tag',
  ])
  const stylesheets = Object.keys(result.metafile.inputs).filter(path => path.endsWith('.css'))
  assert.deepEqual(stylesheets.sort(), ['dist/elements/a-tag.css', 'dist/elements/a-title.css'])
  assert.equal(result.outputFiles.find(file => file.path.endsWith('.js')).text.trim(), '')

  const css = result.outputFiles.find(file => file.path.endsWith('.css')).text
  assert.match(css, /a-title/)
  assert.match(css, /a-tag/)
})

test('the default stylesheet keeps component masks and omits app-specific shapes', async () => {
  const result = await bundleImports(['@antadesign/anta/bundle.css'])
  const css = result.outputFiles.find(file => file.path.endsWith('.css')).text
  for (const shape of ['check', 'calendar-days', 'chevron-right', 'columns-3-cog', 'warning-diamond']) {
    assert.match(css, new RegExp(`a-icon\\[shape=["']?${shape}["']?\\]`))
  }
  for (const shape of ['file-down', 'send', 'sun-moon']) {
    assert.doesNotMatch(css, new RegExp(`a-icon\\[shape=["']?${shape}["']?\\]`))
  }
})

for (const [name, expectedStyles] of Object.entries({
  icon: ['a-icon.css', 'a-icon.shapes.css', 'a-loader.css'],
  loader: ['a-loader.css'],
})) {
  test(`${name} style imports emit no JavaScript or JSX runtime dependency`, async () => {
    const result = await bundleImports([`@antadesign/anta/elements/a-${name}`])
    const inputs = Object.keys(result.metafile.inputs)
    assert.deepEqual(inputs.filter(path => path.endsWith('.css')).sort(),
      expectedStyles.map(file => `dist/elements/${file}`).sort())
    assert.ok(!inputs.some(path => /react|jsx-runtime|anta_helpers/.test(path)))
    assert.equal(result.outputFiles.find(file => file.path.endsWith('.js')).text.trim(), '')
  })

  test(`${name} keeps opt-in, idempotent registration and its class export`, async () => {
    const className = name === 'icon' ? 'AIconElement' : 'ALoaderElement'
    const result = await bundleSource(`
      import { ${className}, register_a_${name} } from '@antadesign/anta/elements/a-${name}'
      globalThis.compatibility = { Element: ${className}, register: register_a_${name} }
    `)
    const registrations = new Map()
    let defineCount = 0
    const context = {
      HTMLElement: class {},
      customElements: {
        get: tag => registrations.get(tag),
        define: (tag, element) => { defineCount++; registrations.set(tag, element) },
      },
    }
    runInNewContext(result.outputFiles.find(file => file.path.endsWith('.js')).text, context)
    assert.equal(registrations.size, 0)
    context.compatibility.register()
    context.compatibility.register()
    assert.equal(defineCount, 1)
    assert.equal(registrations.get(`a-${name}`), context.compatibility.Element)
    assert.ok(new context.compatibility.Element() instanceof context.HTMLElement)
  })
}
