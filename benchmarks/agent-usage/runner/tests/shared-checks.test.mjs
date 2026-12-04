import test from 'node:test'
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { addSharedChecks, withBrowser } from '../browser.mjs'

const dist = '/workspace/node_modules/@antadesign/anta/dist'
const css = (path) => readFile(`${dist}/${path}`, 'utf8')
async function grade(html, run = async () => {}) {
  return withBrowser(
    async ({ page, inspectShared, shared, errors }) => {
      await page.setContent(html)
      await run(page)
      await inspectShared()
      return addSharedChecks(
        { behavior: true, behaviorScore: 1, steps: { task: true } },
        shared,
        errors,
      )
    },
    { appOrigin: 'http://localhost' },
  )
}
const hasFailure = (grade, name) =>
  Object.keys(grade.steps).some((step) => step.startsWith(name))

test('registration checks respect granular imports and CSS-only elements', async () => {
  const tokens = await css('tokens.css')
  const tag = await css('elements/a-tag.css')
  const menu = await css('elements/a-menu.css')
  const text = await css('elements/a-text.css')
  const cssOnly = await grade(
    `<style>${tokens}${tag}${text}</style><a-tag>Ready</a-tag><a-text>Text</a-text>`,
  )
  assert.equal(cssOnly.behavior, true, JSON.stringify(cssOnly))

  const missing = await grade(
    `<style>${tokens}${menu}</style><a-menu></a-menu>`,
  )
  assert.equal(hasFailure(missing, 'Anta elements registered: a-menu'), true)
  assert.equal(missing.behavior, false)

  const registered = await grade(
    `<style>${tokens}${menu}</style><a-menu></a-menu>`,
    (page) =>
      page.evaluate(() =>
        customElements.define('a-menu', class extends HTMLElement {}),
      ),
  )
  assert.equal(registered.behavior, true, JSON.stringify(registered))

  const expandable = await grade(
    `<style>${tokens}${text}</style><a-text expandable>Text</a-text>`,
  )
  assert.equal(hasFailure(expandable, 'Anta elements registered: a-text'), true)
  const box = await css('elements/a-box.css')
  const staticBox = await grade(
    `<style>${tokens}${box}</style><a-box>Content</a-box>`,
  )
  assert.equal(staticBox.behavior, true, JSON.stringify(staticBox))
  const observedBox = await grade(
    `<style>${tokens}${box}</style><a-box observe="size">Content</a-box>`,
  )
  assert.equal(hasFailure(observedBox, 'Anta elements registered: a-box'), true)
  const button = await css('elements/a-button.css')
  const incompleteGranular = await grade(
    `<style>${tokens}${button}</style><a-button>Save</a-button>`,
  )
  assert.equal(
    hasFailure(incompleteGranular, 'Anta elements registered: a-button'),
    true,
  )
})

test('preconfigured setup failures fail use without adding behavior checks', () => {
  const grade = addSharedChecks(
    { use: true, behavior: true, behaviorScore: 1, steps: { task: true } },
    {
      unregistered: new Set(['a-menu']),
      missingStyles: new Set(),
      missingTokens: new Set(),
    },
    [],
    'preconfigured',
  )
  assert.equal(grade.use, false)
  assert.equal(grade.behaviorScore, 1)
  assert.deepEqual(grade.steps, { task: true })
  assert.deepEqual(grade.diagnostics.antaSetupFailures, [
    'Anta elements registered: a-menu',
  ])
})

test('preconfigured setup failures add to existing use failures', () => {
  const grade = addSharedChecks(
    {
      use: false,
      useFailures: ['Expected one actions menu (a-menu); found 0.'],
      behavior: true,
      behaviorScore: 1,
      steps: { task: true },
    },
    {
      unregistered: new Set(['a-button']),
      missingStyles: new Set(['a-tag']),
      missingTokens: new Set(),
    },
    [],
    'preconfigured',
  )
  assert.deepEqual(grade.useFailures, [
    'Expected one actions menu (a-menu); found 0.',
    'The Anta element a-button is not registered.',
    'The installed Anta styles are not loaded for a-tag.',
  ])
})

test('shared setup does not repeat a sample registration failure', () => {
  const grade = addSharedChecks(
    {
      use: false,
      useFailures: [
        'The settings dialog (a-dialog) is not registered as a custom element.',
      ],
      behavior: true,
      behaviorScore: 1,
      steps: { task: true },
    },
    {
      unregistered: new Set(['a-dialog']),
      missingStyles: new Set(),
      missingTokens: new Set(),
    },
    [],
    'preconfigured',
  )
  assert.deepEqual(grade.useFailures, [
    'The settings dialog (a-dialog) is not registered as a custom element.',
  ])
})

test('shared setup distinguishes related element names', () => {
  const grade = addSharedChecks(
    {
      use: false,
      useFailures: ['The menu item (a-menu-item) is not registered.'],
      behavior: true,
      behaviorScore: 1,
      steps: { task: true },
    },
    {
      unregistered: new Set(['a-menu']),
      missingStyles: new Set(),
      missingTokens: new Set(),
    },
    [],
    'preconfigured',
  )
  assert.deepEqual(grade.useFailures, [
    'The menu item (a-menu-item) is not registered.',
    'The Anta element a-menu is not registered.',
  ])
})

test('component CSS and tokens are checked separately from other styles', async () => {
  const tokens = await css('tokens.css')
  const tag = await css('elements/a-tag.css')
  const missing = await grade(
    `<style>${tokens}body { color: red }</style><a-tag>Ready</a-tag>`,
  )
  assert.equal(hasFailure(missing, 'Anta component styles loaded: a-tag'), true)
  const noTokens = await grade(`<style>${tag}</style><a-tag>Ready</a-tag>`)
  assert.equal(
    hasFailure(noTokens, 'Anta tokens available:'),
    true,
    JSON.stringify(noTokens),
  )
  const bundle = await css('bundle.css')
  const full = await grade(`<style>${bundle}</style><a-tag>Ready</a-tag>`)
  assert.equal(full.behavior, true, JSON.stringify(full))
  const native = await grade(
    `<style>${tokens}</style><button data-anta>Save</button>`,
  )
  assert.equal(
    hasFailure(native, 'Anta component styles loaded: button'),
    true,
    JSON.stringify(native),
  )
  const buttonCss = await css('elements/a-button.css')
  const styledNative = await grade(
    `<style>${tokens}${buttonCss}</style><button data-anta>Save</button>`,
  )
  assert.equal(styledNative.behavior, true, JSON.stringify(styledNative))
  const selectCss = await css('components/Select.css')
  const select = await grade(
    `<style>${tokens}${selectCss}</style><a-select-chevron></a-select-chevron>`,
  )
  assert.equal(select.behavior, true, JSON.stringify(select))
  const optimized = selectCss
    .replace(
      'a-select-leading,a-select-chevron{flex:none;color:var(--text-3)}',
      'a-select-leading,a-select-chevron,.extra{color:var(--text-3);flex:none}',
    )
    .replace(
      'a-select-chevron{display:inline-flex;transition:transform .15s ease}',
      '',
    )
  assert.notEqual(optimized, selectCss)
  const merged = await grade(
    `<style>${tokens}${optimized}</style><a-select-chevron></a-select-chevron>`,
  )
  assert.equal(merged.behavior, true, JSON.stringify(merged))
  const missingSelect = await grade(
    `<style>${tokens}</style><a-select-chevron></a-select-chevron>`,
  )
  assert.equal(
    hasFailure(missingSelect, 'Anta component styles loaded: a-select-chevron'),
    true,
  )
  const icon = await css('elements/a-icon.css')
  const unshaped = await grade(
    `<style>${tokens}${icon}</style><a-icon></a-icon>`,
  )
  assert.equal(unshaped.behavior, true, JSON.stringify(unshaped))
  const missingShapes = await grade(
    `<style>${tokens}${icon}</style><a-icon shape="arrow-left"></a-icon>`,
  )
  assert.equal(
    hasFailure(missingShapes, 'Anta component styles loaded: a-icon'),
    true,
  )
  const shapes = await css('elements/a-icon.shapes.css')
  const styledIcon = await grade(
    `<style>${tokens}${icon}${shapes}</style><a-icon shape="arrow-left"></a-icon>`,
  )
  assert.equal(styledIcon.behavior, true, JSON.stringify(styledIcon))
})

test('uncaught browser errors fail behavior with their message', async () => {
  const error = await grade('<p>Ready</p>', async (page) => {
    const raised = page.waitForEvent('pageerror')
    await page.evaluate(() =>
      setTimeout(() => {
        throw new Error('fixture error')
      }, 0),
    )
    await raised
  })
  assert.equal(
    hasFailure(error, 'No uncaught browser errors: Error: fixture error'),
    true,
  )
  assert.equal(error.behaviorScore, 0.5)
})

test('checks retain an observed element and clear delayed registration', async () => {
  const tokens = await css('tokens.css')
  const menu = await css('elements/a-menu.css')
  await withBrowser(
    async ({ page, inspectShared, shared }) => {
      await page.setContent(`<style>${tokens}${menu}</style><a-menu></a-menu>`)
      await inspectShared()
      await page.evaluate(() => document.querySelector('a-menu').remove())
      await inspectShared()
      assert.ok(shared.unregistered.has('a-menu'))
      await page.evaluate(() => {
        customElements.define('a-menu', class extends HTMLElement {})
        document.body.append(document.createElement('a-menu'))
      })
      await inspectShared()
      assert.equal(shared.unregistered.has('a-menu'), false)
    },
    { appOrigin: 'http://localhost' },
  )
})

test('component CSS must apply in the element shadow root', async () => {
  const tokens = await css('tokens.css')
  const tag = await css('elements/a-tag.css')
  const missing = await grade(
    `<style>${tokens}${tag}</style><div id="host"></div>`,
    (page) =>
      page.evaluate(() => {
        document
          .querySelector('#host')
          .attachShadow({ mode: 'open' }).innerHTML = '<a-tag>Ready</a-tag>'
      }),
  )
  assert.equal(hasFailure(missing, 'Anta component styles loaded: a-tag'), true)
  const present = await grade(
    `<style>${tokens}</style><div id="host"></div>`,
    (page) =>
      page.evaluate((tag) => {
        document
          .querySelector('#host')
          .attachShadow({ mode: 'open' }).innerHTML =
          `<style>${tag}</style><a-tag>Ready</a-tag>`
      }, tag),
  )
  assert.equal(present.behavior, true, JSON.stringify(present))
})

test('bundle CSS covers the installed element styles', async () => {
  const tags = (await readdir(`${dist}/elements`))
    .filter((name) => /^a-[a-z-]+\.css$/.test(name))
    .map((name) => name.slice(0, -4))
  const bundle = await css('bundle.css')
  const result = await grade(
    `<style>${bundle}</style>${tags.map((tag) => `<${tag}></${tag}>`).join('')}`,
    (page) =>
      page.evaluate((tags) => {
        for (const tag of tags)
          customElements.define(tag, class extends HTMLElement {})
      }, tags),
  )
  assert.equal(
    hasFailure(result, 'Anta component styles loaded:'),
    false,
    JSON.stringify(result),
  )
  assert.equal(
    hasFailure(result, 'Anta tokens available:'),
    false,
    JSON.stringify(result),
  )
})
