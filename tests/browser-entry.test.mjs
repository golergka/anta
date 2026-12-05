// Exercise generated browser exports in a worker renderer and in a browser registry.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { before, test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { build } from 'esbuild'

const requireSite = createRequire(new URL('../site/package.json', import.meta.url))
let script

before(async () => {
  const bundled = await build({
    stdin: {
      contents: `
        import { Alert, Button, configure } from '@antadesign/anta'
        configure((type, props) => ({ type, props }), undefined, {})
        globalThis.projectButton = props => Button({ label: 'Save', ...props })
        globalThis.projectAlert = () => Alert({ message: 'Connection lost' })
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
  assert.equal(await cleanPage.evaluate(() => customElements.get('a-banner') === undefined), true)
  await cleanPage.evaluate(() => { window.projectAlert() })
  assert.equal(await cleanPage.evaluate(() => Boolean(customElements.get('a-banner'))), true)
})
