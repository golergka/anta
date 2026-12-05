// Exercise generated browser exports in a worker renderer and in a browser registry.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { before, test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { build } from 'esbuild'

const requireSite = createRequire(new URL('../site/package.json', import.meta.url))
let script

before(async () => {
  const bundled = await build({
    stdin: {
      contents: `
        import { Button, Link, configure } from '@antadesign/anta'
        configure((type, props) => ({ type, props }), undefined, {})
        globalThis.projectButton = props => Button({ label: 'Save', ...props })
        globalThis.projectLink = props => Link({ href: '/settings', children: 'Settings', ...props })
      `,
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    platform: 'browser',
    format: 'iife',
    target: 'es2022',
  })
  script = bundled.outputFiles[0].text
})

test('the browser export projects the native tag in a worker renderer', () => {
  const worker = { window: {} }
  runInNewContext(script, worker)
  const button = worker.projectButton()
  assert.equal(button.type, 'a-button')
  assert.equal(button.props.role, 'button')
  const link = worker.projectLink({ target: '_blank', rel: 'noopener' })
  assert.equal(link.type, 'a')
  assert.equal(link.props.href, '/settings')
  assert.equal(link.props.target, '_blank')
  assert.equal(link.props.rel, 'noopener')
})

test('automatic registration leaves application-defined buttons in charge', async t => {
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
    window.clicks = 0
    document.querySelector('a-button').addEventListener('click', () => window.clicks++)
  })
  await page.addScriptTag({ content: script })
  await page.evaluate(() => { window.projectButton() })
  await page.locator('a-button').press('Enter')
  assert.equal(await page.evaluate(() => window.clicks), 0)
  assert.equal(await page.evaluate(() => customElements.get('a-button').name), 'ApplicationButton')

  const cleanPage = await browser.newPage()
  await cleanPage.setContent('<a-button tabindex="0">Anta action</a-button>')
  await cleanPage.addScriptTag({ content: script })
  await cleanPage.evaluate(() => { window.projectButton({ href: '/settings' }) })
  assert.equal(await cleanPage.evaluate(() => customElements.get('a-button') === undefined), true)
  await cleanPage.evaluate(() => {
    window.projectButton()
    window.clicks = 0
    document.querySelector('a-button').addEventListener('click', () => window.clicks++)
  })
  await cleanPage.locator('a-button').press('Enter')
  assert.equal(await cleanPage.evaluate(() => window.clicks), 1)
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
  await page.addScriptTag({ content: script })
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
