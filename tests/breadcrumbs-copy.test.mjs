/** Check clipboard target projection for visible and folded Breadcrumbs items. */
import assert from 'node:assert/strict'
import { Module } from 'node:module'
import { resolve } from 'node:path'
import { before, test } from 'node:test'
import { build } from 'esbuild'

let Breadcrumbs

before(async () => {
  const result = await build({
    stdin: {
      contents: `
        export { Breadcrumbs } from './src/components/Breadcrumbs'
        export { configure } from './src/jsx-runtime'
      `,
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    platform: 'node',
    format: 'cjs',
    jsx: 'automatic',
    jsxImportSource: '@antadesign/anta',
    alias: { '@antadesign/anta/jsx-runtime': resolve('src/jsx-runtime.ts') },
  })
  const compiled = new Module(resolve('tests/breadcrumbs-copy.fixture.cjs'))
  compiled._compile(result.outputFiles[0].text, compiled.id)
  Breadcrumbs = compiled.exports.Breadcrumbs
  compiled.exports.configure(project, Symbol.for('fragment'), {
    useState: initial => [initial, () => {}],
    useMemo: factory => factory(),
  })
})

function project(type, props, ...children) {
  const attributes = children.length ? { ...props, children } : props
  return typeof type === 'function' ? type(attributes) : { type, props: attributes }
}

function nodes(tree) {
  if (Array.isArray(tree)) return tree.flatMap(nodes)
  if (!tree || typeof tree !== 'object') return []
  return [tree, ...nodes(tree.props?.children)]
}

function copyTarget(host) {
  const targets = nodes(host).filter(node => node.type === 'a-copy')
  assert.equal(targets.length, 1)
  return Object.fromEntries(
    Object.entries(targets[0].props).filter(([name, value]) =>
      value !== undefined && (name === 'copy' || name.startsWith('copy-')),
    ),
  )
}

test('Breadcrumbs projects ID copy targets for its visible button and folded menu item', () => {
  const tree = Breadcrumbs({
    maxItems: 2,
    itemsBeforeCollapse: 1,
    items: [
      { id: 'visible', label: 'Copy visible report', copyFrom: 'report:visible' },
      { id: 'folded', label: 'Copy folded report', copyFrom: 'report:folded' },
      { label: 'Report', href: '/report' },
    ],
  })
  const descendants = nodes(tree)
  const visible = descendants.find(node => node.props?.id === 'visible')
  assert.equal(visible?.type, 'a-button')
  assert.equal(visible.props['data-copy-node-button'], '')
  assert.deepEqual(copyTarget(visible), { 'copy-from': 'report:visible' })

  const menu = descendants.find(node => node.type === 'a-menu')
  const folded = nodes(menu).find(node => node.props?.id === 'folded')
  assert.equal(folded?.type, 'a-menu-item')
  assert.equal(folded.props['data-menu-open'], '')
  assert.equal(folded.props['data-copy-node-button'], '')
  assert.deepEqual(copyTarget(folded), { 'copy-from': 'report:folded' })
  assert.ok(descendants.some(node => node.type === 'a' && node.props.href === '/report'))
})

test('Breadcrumbs keeps the raw attributes of existing clipboard targets', () => {
  const tree = Breadcrumbs({
    items: [
      { label: 'Copy value', copy: 'Result', copyWithUrl: true },
      { label: 'Copy ancestor', copyNode: true },
      { label: 'Copy selected ancestor', copyNode: '.result' },
      { label: 'Copy URL', copyUrl: true },
    ],
  })
  const buttons = nodes(tree).filter(node => node.type === 'a-button')
  assert.deepEqual(buttons.map(copyTarget), [
    { copy: 'Result', 'copy-with-url': '' },
    { 'copy-node': '' },
    { 'copy-node': '.result' },
    { 'copy-url': '' },
  ])
})
