// Exercise tab navigation, panel visibility, focus recovery, and styling in Chromium.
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

test('Tabs reports activation and reselect separately from applied selection', async t => {
  const context = await browser.newContext()
  t.after(() => context.close())
  const page = await context.newPage()
  await page.goto(origin)
  const fixture = page.locator('#activated-tabs')
  const details = fixture.getByRole('tab', { name: 'Details' })
  const choices = fixture.locator('output')
  await fixture.getByRole('tabpanel').filter({ hasText: 'Summary panel' }).waitFor()

  await details.click()
  await fixture.getByRole('tabpanel').filter({ hasText: 'Details panel' }).waitFor()
  await details.click()
  await details.press('Enter')
  await details.press('Space')
  await details.press('End')
  await fixture.getByRole('tab', { name: 'History' }).click({ force: true })
  assert.equal(await choices.textContent(), 'details, details again, details again, details again')

  await fixture.getByRole('button', { name: 'Reset report' }).click()
  await fixture.getByRole('tabpanel').filter({ hasText: 'Summary panel' }).waitFor()
  assert.equal(await choices.textContent(), 'details, details again, details again, details again')
  await fixture.getByRole('tab', { name: 'Summary' }).press('ArrowRight')
  await fixture.getByRole('tabpanel').filter({ hasText: 'Details panel' }).waitFor()
  assert.equal(await choices.textContent(), 'details, details again, details again, details again, details')
})

test('Steps forwards pointer and keyboard activation to controlled selection', async t => {
  const context = await browser.newContext()
  t.after(() => context.close())
  const page = await context.newPage()
  await page.goto(origin)
  const fixture = page.locator('#activated-steps')
  const step = value => fixture.getByRole('tab').and(page.locator(`a-tab[value="${value}"]`))
  const preview = name => fixture.getByRole('tabpanel').filter({ hasText: `${name} preview` })
  const activations = fixture.getByRole('status', { name: 'Phase activations' })
  await preview('Details').waitFor()

  await step('review').click({ timeout: 1500 })
  await preview('Review').waitFor({ timeout: 1500 })
  await step('review').press('Enter')
  await step('review').press('ArrowRight')
  await preview('Finish').waitFor({ timeout: 1500 })

  assert.equal(await step('finish').evaluate(tab => tab === tab.getRootNode().activeElement), true)
  assert.equal(await activations.textContent(), 'review, review again, finish')
})

test('TabList navigates rich tabs while pointer and keyboard commands stay independent', async t => {
  const context = await browser.newContext()
  t.after(() => context.close())
  const page = await context.newPage()
  await page.goto(origin)
  const fixture = page.locator('#file-tabs')
  const tablist = fixture.getByRole('tablist', { name: 'Open files' })
  const tab = name => tablist.getByRole('tab', { name, exact: true })
  const pin = fixture.getByRole('button', { name: 'Pin Settings' })
  const activations = fixture.getByRole('status', { name: 'Activations', exact: true })
  const pinActivations = fixture.getByRole('status', { name: 'Pin activations' })
  const selected = async name => {
    await tab(name).and(page.locator(':state(selected)')).waitFor()
    await fixture.getByRole('tabpanel').filter({ hasText: `${name} document` }).waitFor()
    await fixture.locator('[data-file-previews]').getByRole('tabpanel').filter({ hasText: `${name} preview` }).waitFor()
  }

  await selected('Draft')
  assert.equal(await tablist.getByRole('tab').count(), 4)
  assert.equal(await tablist.getByRole('button').count(), 0)
  assert.equal(await tab('History').isDisabled(), true)
  assert.deepEqual(await tablist.getByRole('tab').evaluateAll(tabs => tabs.map(tab => tab.tabIndex)), [0, -1, -1, -1])

  await tab('Draft').click()
  for (const [key, name] of [['ArrowRight', 'Settings'], ['End', 'Readme'], ['Home', 'Draft'], ['ArrowLeft', 'Readme']]) {
    await page.keyboard.press(key)
    await selected(name)
    assert.equal(await tab(name).evaluate(element => element === document.activeElement), true)
  }
  const switches = 'draft again, settings, readme, draft, readme'
  assert.equal(await activations.textContent(), switches)

  // Navigate to the sibling action in the tab order, then test its own keys.
  await fixture.getByRole('button', { name: 'Close Settings' }).focus()
  await page.keyboard.press('Tab')
  assert.equal(await pin.evaluate(element => element === document.activeElement), true)
  for (const key of ['ArrowRight', 'Home', 'End', 'Delete']) await page.keyboard.press(key)
  assert.equal(await pin.evaluate(element => element === document.activeElement), true)
  assert.equal(await pinActivations.textContent(), '0')

  for (const [index, input] of ['Enter', 'Space', 'click'].entries()) {
    if (input === 'click') await pin.click()
    else await page.keyboard.press(input)
    assert.equal(await pinActivations.textContent(), String(index + 1))
    await selected('Readme')
    assert.equal(await activations.textContent(), switches)
  }
  assert.equal(await tab('Settings').count(), 1)
  assert.equal(await fixture.getByRole('status', { name: 'Close request' }).textContent(), '')
})

test('TabList repairs focus when a focused tab is disabled or closed', async t => {
  const context = await browser.newContext()
  t.after(() => context.close())
  const page = await context.newPage()
  await page.goto(origin)
  const fixture = page.locator('#file-tabs')
  const tablist = fixture.getByRole('tablist', { name: 'Open files' })
  const tab = name => tablist.getByRole('tab', { name, exact: true })

  await tab('Draft').focus()
  await page.keyboard.press('F2')
  await tab('Settings').and(page.locator(':focus')).waitFor()
  assert.equal(await tab('Draft').isDisabled(), true)
  assert.equal(await tab('Draft').evaluate(element => element.matches(':state(selected)')), true)
  assert.equal(await tab('Draft').getAttribute('tabindex'), '-1')
  assert.equal(await tab('Settings').getAttribute('tabindex'), '0')

  await page.keyboard.press('Enter')
  await fixture.getByRole('tabpanel').filter({ hasText: 'Settings document' }).waitFor()
  await page.keyboard.press('Delete')
  await tab('Readme').and(page.locator(':focus')).waitFor()
  await fixture.getByRole('tabpanel').filter({ hasText: 'Readme document' }).waitFor()
  await fixture.locator('[data-file-previews]').getByRole('tabpanel').filter({ hasText: 'Readme preview' }).waitFor()
  assert.equal(await tab('Settings').count(), 0)
  assert.equal(await fixture.getByRole('button', { name: 'Pin Settings' }).count(), 0)
  assert.equal(await fixture.getByRole('status', { name: 'Close request' }).textContent(), 'settings → readme')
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

test('A separate TabPanel follows its named strip and exposes only the selected panel link', async t => {
  const context = await browser.newContext()
  t.after(() => context.close())
  const page = await context.newPage()
  await page.goto(origin)

  const fixture = page.locator('#split-tabs')
  const inbox = fixture.getByRole('tab', { name: 'Inbox', exact: true })
  const saved = fixture.getByRole('tab', { name: 'Saved', exact: true })
  const session = await context.newCDPSession(page)
  const panelNames = async () => {
    const { nodes } = await session.send('Accessibility.getFullAXTree')
    return nodes.filter(node => !node.ignored && node.role.value === 'tabpanel').map(node => node.name.value)
  }
  const expectActive = async (label, tab) => {
    const link = fixture.getByRole('link', { name: `${label} link`, exact: true })
    await link.waitFor()
    assert.equal(await fixture.getByRole('link').count(), 1)
    assert.ok((await panelNames()).includes(label))
    await tab.focus()
    await page.keyboard.press('Tab')
    assert.equal(await link.evaluate(element => element === document.activeElement), true)
  }

  await expectActive('Inbox', inbox)
  await inbox.press('End')
  await expectActive('Saved', saved)
  await saved.press('Home')
  await expectActive('Inbox', inbox)

  const strip = fixture.locator('#split-strip')
  await strip.evaluate(element => {
    const list = document.createElement('a-tabs-list')
    list.append(element.querySelector('a-tab[value="inbox"]'))
    const nested = document.createElement('a-tabs')
    nested.innerHTML = '<a-tab value="inbox">Unrelated inbox</a-tab>'
    element.prepend(nested, list)
  })
  assert.ok((await panelNames()).includes('Inbox'))
  assert.ok(!(await panelNames()).includes('Unrelated inbox'))

  const list = strip.locator('a-tabs-list')
  await list.evaluate(element => { element.innerHTML = '<a-tab value="inbox">Current inbox</a-tab>' })
  assert.ok((await panelNames()).includes('Current inbox'))
  await list.evaluate(element => {
    element.firstElementChild.setAttribute('value', 'other')
    element.insertAdjacentHTML('beforeend', '<a-tab value="temporary">Renamed inbox</a-tab>')
  })
  assert.ok(!(await panelNames()).includes('Current inbox'))
  await list.evaluate(element => element.lastElementChild.setAttribute('value', 'inbox'))
  assert.ok((await panelNames()).includes('Renamed inbox'))
})

test('Explicit TabPanel associations observe late targets in their own root and release shared observation', async t => {
  const context = await browser.newContext()
  t.after(() => context.close())
  const page = await context.newPage()
  await page.addInitScript(() => {
    const Observer = window.MutationObserver
    window.tabPanelObservers = { observing: 0, disconnected: 0 }
    window.MutationObserver = class extends Observer {
      observe(target, options) {
        if (target instanceof ShadowRoot && options.attributeFilter?.includes('id')) {
          this.tracksIds = true
          tabPanelObservers.observing++
        }
        return super.observe(target, options)
      }
      disconnect() {
        if (this.tracksIds) {
          this.tracksIds = false
          tabPanelObservers.disconnected++
        }
        return super.disconnect()
      }
    }
  })
  await page.goto(origin)
  await page.locator('#split-strip').waitFor()

  await page.evaluate(() => {
    const host = document.createElement('div')
    host.id = 'named-panels-host'
    document.body.append(host)
    const root = host.attachShadow({ mode: 'open' })
    root.innerHTML = `
      <section id="strips"></section>
      <a-tabs default-state="inbox"><a-tab value="inbox">Neighbor</a-tab></a-tabs>
      <a-tabpanel value="inbox" tabs-id="split-strip">First</a-tabpanel>
      <a-tabpanel value="saved" tabs-id="split-strip">Second</a-tabpanel>`
  })
  const expectActive = async texts => {
    await page.waitForFunction(expected => {
      const root = document.querySelector('#named-panels-host').shadowRoot
      const active = Array.from(root.querySelectorAll('a-tabpanel:state(active)'), panel => panel.textContent)
      return JSON.stringify(active) === JSON.stringify(expected)
    }, texts)
  }
  await expectActive([])
  assert.deepEqual(await page.evaluate(() => tabPanelObservers), { observing: 1, disconnected: 0 })

  const mountStrip = (id, value) => page.evaluate(({ id, value }) => {
    const root = document.querySelector('#named-panels-host').shadowRoot
    const strip = document.createElement('a-tabs')
    strip.id = id
    strip.setAttribute('state', value)
    strip.innerHTML = '<a-tab value="inbox">Inbox</a-tab><a-tab value="saved">Saved</a-tab>'
    root.querySelector('#strips').replaceChildren(strip)
  }, { id, value })

  await mountStrip('split-strip', 'inbox')
  await expectActive(['First'])
  await mountStrip('split-strip', 'saved')
  await expectActive(['Second'])

  await page.locator('#named-panels-host #split-strip').evaluate(strip => { strip.id = 'renamed-strip' })
  await expectActive([])
  await page.locator('#named-panels-host a-tabpanel').nth(1).evaluate(panel => panel.setAttribute('tabs-id', 'renamed-strip'))
  await expectActive(['Second'])

  const panels = page.locator('#named-panels-host a-tabpanel')
  await panels.first().evaluate(panel => panel.setAttribute('tabs-id', ''))
  await expectActive(['Second'])
  await panels.first().evaluate(panel => panel.removeAttribute('tabs-id'))
  await expectActive(['First', 'Second'])
  await panels.first().evaluate(panel => panel.remove())
  assert.deepEqual(await page.evaluate(() => tabPanelObservers), { observing: 1, disconnected: 0 })
  await panels.first().evaluate(panel => panel.remove())
  assert.deepEqual(await page.evaluate(() => tabPanelObservers), { observing: 1, disconnected: 1 })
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
