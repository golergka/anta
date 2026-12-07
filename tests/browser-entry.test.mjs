// Verify worker rendering and explicit browser registration through package exports.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { before, test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { build } from 'esbuild'

const requireSite = createRequire(new URL('../site/package.json', import.meta.url))
let jsxScript
let buttonRegistration
const bulkRegistrations = new Map()

async function browserScript(contents) {
  const bundled = await build({
    stdin: { contents, resolveDir: process.cwd() },
    bundle: true,
    write: false,
    platform: 'browser',
    format: 'iife',
    outfile: 'browser-consumer.js',
    target: 'es2022',
  })
  return bundled.outputFiles.find(file => file.path.endsWith('.js')).text
}

before(async () => {
  const [jsx, button, bundle, elements] = await Promise.all([
    browserScript(`
      import { Button, Link, Tag, configure } from '@antadesign/anta'
      configure((type, props) => ({ type, props }), undefined, {})
      globalThis.projectButton = props => Button({ label: 'Save', ...props })
      globalThis.projectLink = props => Link({ href: '/settings', children: 'Settings', ...props })
      globalThis.projectTag = () => Tag({ label: 'Passed', tone: 'success' })
    `),
    browserScript(`
      import { AButtonElement } from '@antadesign/anta/elements/a-button'
      globalThis.AntaButtonElement = AButtonElement
    `),
    browserScript("import '@antadesign/anta/bundle'"),
    browserScript("import '@antadesign/anta/elements'"),
  ])
  jsxScript = jsx
  buttonRegistration = button
  bulkRegistrations.set('bundle', bundle)
  bulkRegistrations.set('elements', elements)
})

test('root JSX projects Button, Tag, and Link in a worker renderer', () => {
  const worker = { window: {} }
  runInNewContext(jsxScript, worker)
  const button = worker.projectButton()
  assert.equal(button.type, 'a-button')
  assert.equal(button.props.role, 'button')
  const tag = worker.projectTag()
  assert.equal(tag.type, 'a-tag')
  assert.equal(tag.props.tone, 'success')
  const link = worker.projectLink({ target: '_blank', rel: 'noopener' })
  assert.equal(link.type, 'a')
  assert.equal(link.props.href, '/settings')
  assert.equal(link.props.target, '_blank')
  assert.equal(link.props.rel, 'noopener')
})

test('root JSX leaves existing definitions alone and the explicit button entry keeps the first constructor', async t => {
  const { chromium } = requireSite('playwright')
  const browser = await chromium.launch({
    headless: true,
    channel: process.env.CAPTURE_TEST_BROWSER_CHANNEL || undefined,
  })
  t.after(() => browser.close())

  const page = await browser.newPage()
  await page.setContent('<a-button tabindex="0">Application action</a-button>')
  await page.evaluate(() => {
    class ApplicationButton extends HTMLElement {}
    customElements.define('a-button', ApplicationButton)
    window.ApplicationButton = ApplicationButton
    window.clicks = 0
    document.querySelector('a-button').addEventListener('click', () => window.clicks++)
  })
  await page.addScriptTag({ content: jsxScript })
  await page.evaluate(() => { window.projectButton() })
  await page.locator('a-button').press('Enter')
  assert.equal(await page.evaluate(() => window.clicks), 0)
  await page.addScriptTag({ content: buttonRegistration })
  assert.deepEqual(await page.evaluate(() => {
    const constructor = customElements.get('a-button')
    return [constructor === window.ApplicationButton, constructor === window.AntaButtonElement]
  }), [true, false])

  const cleanPage = await browser.newPage()
  await cleanPage.setContent('<a-button tabindex="0">Anta action</a-button>')
  await cleanPage.addScriptTag({ content: jsxScript })
  await cleanPage.evaluate(() => {
    window.projectButton({ href: '/settings' })
    window.projectButton()
    window.clicks = 0
    document.querySelector('a-button').addEventListener('click', () => window.clicks++)
  })
  assert.equal(await cleanPage.evaluate(() => customElements.get('a-button') === undefined), true)
  await cleanPage.locator('a-button').press('Enter')
  assert.equal(await cleanPage.evaluate(() => window.clicks), 0)

  await cleanPage.addScriptTag({ content: buttonRegistration })
  await cleanPage.addScriptTag({ content: bulkRegistrations.get('bundle') })
  assert.deepEqual(await cleanPage.evaluate(() => [
    customElements.get('a-button') === window.AntaButtonElement,
    document.querySelector('a-button') instanceof window.AntaButtonElement,
  ]), [true, true])
  await cleanPage.locator('a-button').press('Enter')
  assert.equal(await cleanPage.evaluate(() => window.clicks), 1)
})

test('the explicit bundle and elements entries register interactive elements', async t => {
  const { chromium } = requireSite('playwright')
  const browser = await chromium.launch({
    headless: true,
    channel: process.env.CAPTURE_TEST_BROWSER_CHANNEL || undefined,
  })
  t.after(() => browser.close())

  for (const [entry, script] of bulkRegistrations) {
    const page = await browser.newPage()
    await page.addScriptTag({ content: script })
    const registered = await page.evaluate(() => ['a-button', 'a-expander', 'a-tag']
      .map(tag => Boolean(customElements.get(tag))))
    assert.deepEqual(registered, [true, true, false], entry)
    await page.close()
  }
})

test('Link inherits Anta styles and uses native form and keyboard behavior', async t => {
  const { chromium } = requireSite('playwright')
  const browser = await chromium.launch({
    headless: true,
    channel: process.env.CAPTURE_TEST_BROWSER_CHANNEL || undefined,
  })
  t.after(() => browser.close())
  const [tokens, linkStyles] = await Promise.all([
    readFile(new URL('../dist/tokens.css', import.meta.url), 'utf8'),
    readFile(new URL('../dist/elements/a-link.css', import.meta.url), 'utf8'),
  ])
  const page = await browser.newPage()
  await page.route('https://links.test/**', route => route.fulfill({
    contentType: 'text/html',
    body: '<!doctype html><form><input required><button>Save</button></form>',
  }))
  await page.goto('https://links.test/')
  await page.addStyleTag({ content: tokens })
  await page.addStyleTag({ content: linkStyles })
  await page.addScriptTag({ content: jsxScript })
  assert.deepEqual(await page.evaluate(() => {
    const { type, props } = window.projectLink()
    const anchor = document.createElement(type)
    for (const [name, value] of Object.entries(props)) anchor.setAttribute(name, value)
    anchor.textContent = 'Settings'
    document.querySelector('form').append(anchor)
    for (const event of ['submit', 'invalid']) {
      document.addEventListener(event, () => sessionStorage.setItem('form-interaction', event), true)
    }
    const style = getComputedStyle(anchor)
    return [style.textDecorationLine, style.display, Boolean(customElements.get('a-button'))]
  }), ['underline', 'inline', false])
  await page.getByRole('link', { name: 'Settings' }).press('Enter')
  await page.waitForURL('https://links.test/settings')
  assert.equal(await page.evaluate(() => sessionStorage.getItem('form-interaction')), null)
})
