import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { build } from 'esbuild'

const requireSite = createRequire(new URL('../site/package.json', import.meta.url))
const requireRoot = createRequire(import.meta.url)
const { chromium } = requireSite('playwright')
let browser, server, origin

before(async () => {
  const result = await build({
    entryPoints: ['tests/tabs.fixture.tsx'],
    bundle: true,
    write: false,
    outfile: 'fixture.js',
    format: 'esm',
    target: 'es2022',
    jsx: 'automatic',
    jsxImportSource: '@antadesign/anta',
    nodePaths: [resolve('site/node_modules')],
    alias: {
      '@antadesign/anta/jsx-runtime': resolve('src/jsx-runtime.ts'),
      react: requireSite.resolve('preact/compat'),
    },
  })
  const assets = new Map(result.outputFiles.map(file => [file.path.endsWith('.css') ? '/fixture.css' : '/fixture.js', file.text]))
  server = createServer((req, res) => {
    res.setHeader('Content-Type', req.url.endsWith('.js') ? 'text/javascript' : req.url.endsWith('.css') ? 'text/css' : 'text/html')
    res.end(assets.get(req.url) ?? '<!doctype html><link rel="stylesheet" href="/fixture.css"><div id="mount"></div><script type="module" src="/fixture.js"></script>')
  })
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  origin = `http://127.0.0.1:${server.address().port}`
  browser = await chromium.launch({ headless: true, channel: process.env.CAPTURE_TEST_BROWSER_CHANNEL || undefined })
})

after(async () => {
  await browser?.close()
  if (server) await new Promise(resolve => server.close(resolve))
})

test('Tabs uses one tab stop and TabPanel forwards common props', async t => {
  const context = await browser.newContext()
  t.after(() => context.close())
  const page = await context.newPage()
  await page.goto(origin)
  await page.waitForSelector('a-tabpanel[data-panel="account"]')

  assert.deepEqual(await page.locator('#basic-tabs a-tab').evaluateAll(tabs => tabs.map(tab => tab.tabIndex)), [0, -1, -1])
  assert.equal(await page.locator('a-tabpanel[data-panel="account"]').evaluate(panel => panel.tabIndex), 0)

  await page.locator('a-tab[value="account"]').focus()
  await page.keyboard.press('ArrowRight')
  await page.waitForFunction(() => document.querySelector('a-tab[value="security"]')?.tabIndex === 0)

  assert.deepEqual(await page.locator('#basic-tabs a-tab').evaluateAll(tabs => tabs.map(tab => tab.tabIndex)), [-1, 0, -1])
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('value')), 'security')
})

test('Text inputs next to raw tabs keep focus and caret navigation', async t => {
  const context = await browser.newContext()
  t.after(() => context.close())
  const page = await context.newPage()
  await page.goto(origin)
  const group = page.locator('#raw-group')
  const activity = group.getByRole('tab', { name: 'Activity' })
  const filter = group.getByRole('textbox', { name: 'Filter views' })
  const keys = [['Home', 0], ['End', 6], ['ArrowLeft', 2], ['ArrowRight', 4]]

  for (const [key, caret] of keys) {
    await t.test(key, async () => {
      await activity.click()
      await filter.fill('filter')
      await filter.evaluate(input => input.setSelectionRange(3, 3))
      await page.keyboard.press(key)

      const state = await filter.evaluate(input => ({
        selected: input.closest('a-tabs').value,
        focused: input === document.activeElement,
        caret: input.selectionStart,
      }))
      assert.deepEqual(state, { selected: 'activity', focused: true, caret })
    })
  }
})

test('Raw tabs still navigate from the focusable host and individual triggers', async t => {
  const context = await browser.newContext()
  t.after(() => context.close())
  const page = await context.newPage()
  await page.goto(origin)
  const host = page.getByRole('tablist', { name: 'Raw views' })
  await host.press('ArrowRight')
  assert.equal(await host.evaluate(tabs => tabs.value), 'activity')
  assert.equal(await host.evaluate(tabs => tabs === document.activeElement), true)
  await page.keyboard.press('End')
  assert.equal(await host.evaluate(tabs => tabs.value), 'settings')

  const group = page.locator('#raw-group')
  await group.getByRole('tab', { name: 'Activity' }).press('ArrowRight')
  assert.equal(await group.evaluate(tabs => tabs.value), 'settings')
  assert.equal(await group.getByRole('tab', { name: 'Settings' }).evaluate(tab => tab === document.activeElement), true)
  await page.keyboard.press('Home')
  assert.equal(await group.evaluate(tabs => tabs.value), 'overview')
  assert.equal(await group.getByRole('tab', { name: 'Overview' }).evaluate(tab => tab === document.activeElement), true)
})

for (const mode of ['controlled', 'uncontrolled']) {
  test(`Closing a focused ${mode} tab keeps selection and focus inside the strip`, async t => {
    const context = await browser.newContext()
    t.after(() => context.close())
    const page = await context.newPage()
    await page.goto(origin)
    const fixture = page.locator(`#${mode}-close`)
    const tab = name => fixture.getByRole('tab', { name, exact: true })
    const close = name => fixture.getByRole('button', { name: `Close ${name}`, exact: true })
    const tablist = fixture.getByRole('tablist', { name: 'Reports' })
    assert.equal(await tablist.getByRole('tab').count(), 5)
    assert.equal(await tablist.getByRole('button').count(), 0)
    await page.addScriptTag({ path: requireRoot.resolve('axe-core/axe.min.js') })
    const { violations } = await page.evaluate(selector => window.axe.run(selector, {
      runOnly: ['aria-required-children', 'aria-required-parent', 'nested-interactive'],
    }), `#${mode}-close`)
    assert.deepEqual(violations.map(({ id }) => id), [])
    const [summaryBox, closeBox, settingsBox] = await Promise.all([
      tab('Summary').boundingBox(), close('Summary').boundingBox(), tab('Settings').boundingBox(),
    ])
    assert.equal(closeBox.y, summaryBox.y)
    assert.ok(closeBox.x >= summaryBox.x + summaryBox.width)
    if (mode === 'controlled') assert.ok(settingsBox.y > closeBox.y)
    else assert.ok(settingsBox.x >= closeBox.x + closeBox.width)
    await fixture.evaluate(form => {
      form.addEventListener('submit', event => {
        event.preventDefault()
        form.dataset.submitted = 'true'
      })
    })
    assert.equal(await close('History').isDisabled(), true)
    await close('Archive').press('Enter')
    assert.equal(await tab('Archive').count(), 1)
    assert.equal(await close('Archive').evaluate(button => button === document.activeElement), true)

    await tab('Summary').focus()
    await page.keyboard.press('Tab')
    assert.equal(await close('Summary').evaluate(button => button === document.activeElement), true)
    await page.keyboard.press('Enter')
    await fixture.getByRole('tabpanel').filter({ hasText: 'Settings report' }).waitFor()
    assert.equal(await tab('Summary').count(), 0)
    assert.equal(await tab('Settings').evaluate(element => element === document.activeElement), true)
    assert.equal(await fixture.getAttribute('data-submitted'), null)

    await page.keyboard.press('Delete')
    await fixture.getByRole('tabpanel').filter({ hasText: 'Archive report' }).waitFor()
    assert.equal(await tab('Settings').count(), 0)
    assert.equal(await tab('Archive').evaluate(element => element === document.activeElement), true)

    await page.keyboard.press(mode === 'controlled' ? 'ArrowDown' : 'ArrowRight')
    await fixture.getByRole('tabpanel').filter({ hasText: 'Overview report' }).waitFor()
    assert.equal(await tab('Overview').evaluate(element => element === document.activeElement), true)
  })
}

test('Tab actions have independent focus and events alongside close buttons', async t => {
  const context = await browser.newContext()
  t.after(() => context.close())
  const page = await context.newPage()
  await page.goto(origin)
  const fixture = page.locator('#tabs-with-actions')
  const group = fixture.getByRole('group')
  const tablist = group.getByRole('tablist', { name: 'Report views' })
  const overview = tablist.getByRole('tab', { name: 'Overview', exact: true })
  const activity = tablist.getByRole('tab', { name: 'Activity', exact: true })
  const settings = tablist.getByRole('tab', { name: 'Settings', exact: true })
  const pin = group.getByRole('button', { name: 'Pin Activity' })
  const filter = group.getByRole('textbox', { name: 'Filter Activity' })
  const close = group.getByRole('button', { name: 'Close Activity' })
  const changeCount = fixture.getByLabel('Tab change count')
  const panel = text => fixture.getByRole('tabpanel').filter({ hasText: text })

  await panel('Overview report').waitFor()
  assert.equal(await tablist.getByRole('tab').count(), 3)
  assert.equal(await tablist.getByRole('button').count(), 0)
  assert.equal(await tablist.getByRole('textbox').count(), 0)
  assert.equal(await pin.count(), 1)
  assert.equal(await filter.count(), 1)
  await page.addScriptTag({ path: requireRoot.resolve('axe-core/axe.min.js') })
  const { violations } = await fixture.evaluate(element => window.axe.run(element, {
    runOnly: ['aria-required-children', 'aria-required-parent', 'nested-interactive'],
  }))
  assert.deepEqual(violations.map(({ id }) => id), [])

  await pin.click()
  assert.equal(await pin.getAttribute('aria-pressed'), 'true')
  assert.equal(await pin.evaluate(button => button === document.activeElement), true)
  assert.equal(await panel('Overview report').isVisible(), true)
  assert.equal(await changeCount.textContent(), '0')

  await page.keyboard.press('Tab')
  assert.equal(await filter.evaluate(input => input === document.activeElement), true)
  await page.keyboard.type('events')
  await page.keyboard.press('Home')
  assert.equal(await filter.evaluate(input => input.selectionStart), 0)
  await page.keyboard.press('Tab')
  assert.equal(await fixture.getByLabel('Committed filter').textContent(), 'events')
  assert.equal(await changeCount.textContent(), '0')
  assert.equal(await panel('Overview report').isVisible(), true)

  await overview.press('ArrowRight')
  await panel('Activity report').waitFor()
  assert.equal(await activity.evaluate(tab => tab === document.activeElement), true)
  assert.equal(await changeCount.textContent(), '1')

  await close.press('Enter')
  await panel('Settings report').waitFor()
  assert.equal(await settings.evaluate(tab => tab === document.activeElement), true)
  assert.equal(await activity.count(), 0)
  assert.equal(await pin.count(), 0)
  assert.equal(await filter.count(), 0)
  assert.equal(await changeCount.textContent(), '2')
})

test('TabPanel follows its own strip across sibling and nested Tabs and Steps', async t => {
  const context = await browser.newContext()
  t.after(() => context.close())
  const page = await context.newPage()
  await page.goto(origin)

  const active = async selector => page.locator(selector).evaluateAll(panels =>
    panels.filter(panel => panel.matches(':state(active)')).map(panel => panel.textContent))

  assert.deepEqual(await active('#sibling-tabs a-tabpanel'), ['First panel', 'Second panel'])
  assert.deepEqual(await active('#nested-tabs a-tabpanel'), ['Inner panel', 'Outer panel'])
  assert.deepEqual(await active('#nested-steps a-tabpanel'), ['Inner step panel', 'Stage panel'])

  await page.locator('#sibling-tabs a-tabs').nth(1).locator('a-tab[value="later"]').click()
  assert.deepEqual(await active('#sibling-tabs a-tabpanel'), ['First panel', 'Later panel'])
  await page.locator('#nested-tabs a-tabs').first().locator('a-tab[value="other"]').click()
  assert.deepEqual(await active('#nested-tabs a-tabpanel'), ['Inner panel', 'Other panel'])
})

test('Antune preserves strip fills and selected per-tab fills', async t => {
  const context = await browser.newContext()
  t.after(() => context.close())
  const page = await context.newPage()
  await page.goto(origin)
  await page.waitForSelector('a-tabpanel[data-panel="account"]')
  await page.addStyleTag({ content: await readFile('src/tokens.css', 'utf8') })
  await page.addStyleTag({ content: 'a-tab { transition: none; }' })
  const theme = await page.addStyleTag({ content: await readFile('src/theme-antune.css', 'utf8') })
  const results = await page.evaluate(theme => {
    const tabs = document.querySelector('#basic-tabs a-tabs')
    tabs.setAttribute('noslide', '')
    const selected = tabs.querySelector('a-tab:state(selected)')
    const results = []
    for (const scheme of ['light', 'dark']) {
      document.documentElement.style.colorScheme = scheme
      document.documentElement.classList.toggle('dark', scheme === 'dark')
      for (const priority of ['primary', 'secondary']) {
        tabs.setAttribute('priority', priority)
        for (const perTab of [false, true]) {
          for (const tone of ['brand', 'info', 'success', 'warning', 'critical', '#e0457b']) {
            tabs.removeAttribute('tone')
            selected.removeAttribute('tone')
            const target = perTab ? selected : tabs
            target.setAttribute('tone', tone)
            const background = () => getComputedStyle(priority === 'primary' ? tabs : selected).backgroundColor
            theme.sheet.disabled = true
            const base = background()
            target.setAttribute('tone', 'neutral')
            const neutral = background()
            theme.sheet.disabled = false
            const themedNeutral = background()
            target.setAttribute('tone', tone)
            results.push({ scheme, priority, perTab, tone, base, neutral, themedNeutral, themed: background() })
          }
        }
      }
    }
    return results
  }, theme)
  for (const { base, neutral, themedNeutral, themed, ...variant } of results) {
    const description = JSON.stringify(variant)
    if (variant.priority === 'primary' && variant.perTab) {
      assert.equal(base, neutral, `Option tone should preserve the track: ${description}`)
      assert.equal(themed, themedNeutral, `Antune should preserve its neutral track: ${description}`)
    } else {
      assert.notEqual(base, neutral, `Tone should tint the fill: ${description}`)
      assert.equal(themed, base, `Antune should preserve the tone fill: ${description}`)
    }
  }
})

test('Per-tab tones preserve the track and match the named-tone indicator', async t => {
  const context = await browser.newContext()
  t.after(() => context.close())
  const page = await context.newPage()
  await page.goto(origin)
  await page.waitForSelector('a-tabpanel[data-panel="account"]')
  await page.addStyleTag({ content: await readFile('src/tokens.css', 'utf8') })
  await page.addStyleTag({ content: 'a-tab, a-tabs::before { transition: none !important; }' })
  for (const theme of [null, 'antune', 'antithesis']) {
    const stylesheet = theme && await page.addStyleTag({ content: await readFile(`src/theme-${theme}.css`, 'utf8') })
    const results = await page.evaluate(() => {
      const tabs = document.querySelector('#basic-tabs a-tabs')
      const selected = tabs.querySelector('a-tab:state(selected)')
      const sibling = tabs.querySelector('a-tab:not(:state(selected))')
      const paint = element => {
        const style = getComputedStyle(element)
        return { background: style.backgroundColor, shadow: style.boxShadow }
      }
      const indicator = () => {
        const style = tabs.hasAttribute('noslide') ? getComputedStyle(selected) : getComputedStyle(tabs, '::before')
        return { background: style.backgroundColor, shadow: style.boxShadow }
      }
      const results = []
      for (const scheme of ['light', 'dark']) {
        document.documentElement.style.colorScheme = scheme
        document.documentElement.classList.toggle('dark', scheme === 'dark')
        for (const priority of ['primary', 'secondary']) {
          tabs.setAttribute('priority', priority)
          for (const noslide of [false, true]) {
            if (!noslide && !CSS.supports('anchor-scope: all')) continue
            tabs.toggleAttribute('noslide', noslide)
            for (const stripTone of ['neutral', 'brand']) {
              selected.removeAttribute('tone')
              tabs.setAttribute('tone', stripTone)
              const track = paint(tabs)
              const siblingColor = getComputedStyle(sibling).color
              for (const tone of ['neutral', 'brand', 'info', 'success', 'warning', 'critical']) {
                selected.removeAttribute('tone')
                tabs.setAttribute('tone', tone)
                const expected = indicator()
                tabs.setAttribute('tone', stripTone)
                selected.setAttribute('tone', tone)
                results.push({ scheme, priority, noslide, stripTone, tone, track, actualTrack: paint(tabs), expected, actual: indicator(), siblingColor, actualSiblingColor: getComputedStyle(sibling).color })
              }
              selected.setAttribute('tone', '#e0457b')
              results.push({ scheme, priority, noslide, stripTone, tone: '#e0457b', track, actualTrack: paint(tabs), siblingColor, actualSiblingColor: getComputedStyle(sibling).color })
            }
          }
        }
      }
      return results
    })
    for (const { track, actualTrack, expected, actual, siblingColor, actualSiblingColor, ...variant } of results) {
      const description = JSON.stringify({ theme, ...variant })
      assert.deepEqual(actualTrack, track, `Option tone should preserve the track: ${description}`)
      assert.equal(actualSiblingColor, siblingColor, `Option tone should preserve sibling labels: ${description}`)
      if (expected) assert.deepEqual(actual, expected, `Indicator should use the option tone: ${description}`)
    }
    if (stylesheet) await stylesheet.evaluate(element => element.remove())
  }
})
