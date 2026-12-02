import test from 'node:test'
import assert from 'node:assert/strict'
import { addSharedChecks, withBrowser } from '../browser.mjs'

async function grade(html, run = async () => {}) {
  return withBrowser(async ({ page, inspectShared, shared, errors }) => {
    await page.setContent(html)
    await run(page)
    await inspectShared()
    return addSharedChecks({ behavior: true, behaviorScore: 1, steps: { task: true } }, shared, errors)
  }, { appOrigin: 'http://localhost' })
}

test('shared checks report registration without failing CSS-only elements', async () => {
  const cssOnly = await grade('<style>a-tag { color: red }</style><a-tag>Ready</a-tag>')
  assert.equal(cssOnly.behavior, true)
  assert.equal(cssOnly.diagnostics.unregisteredAntaElements, undefined)

  const missing = await grade('<style>a-menu { display: block }</style><a-menu></a-menu>')
  assert.ok(missing.diagnostics.unregisteredAntaElements.includes('a-menu'))
  assert.equal(missing.behavior, true)

  const registered = await grade('<style>a-menu { display: block }</style><a-menu></a-menu>', page =>
    page.evaluate(() => customElements.define('a-menu', class extends HTMLElement {})))
  assert.equal(registered.diagnostics.unregisteredAntaElements, undefined)
})

test('shared behavior checks fail missing styles and uncaught errors', async () => {
  const missing = await grade('<a-tag>Ready</a-tag>')
  assert.equal(missing.steps['Anta elements have author styles'], false)
  assert.equal(missing.behaviorScore, 0.5)

  const error = await grade('<p>Ready</p>', async page => {
    const raised = page.waitForEvent('pageerror')
    await page.evaluate(() => setTimeout(() => { throw new Error('fixture error') }, 0))
    await raised
  })
  assert.equal(error.steps['No uncaught browser errors'], false)
  assert.match(error.browserErrors[0], /fixture error/)
  assert.equal(error.behaviorScore, 0.5)
})
