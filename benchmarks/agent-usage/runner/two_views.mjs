// The runner supplies this script after the agent's turn.
import { chromium } from '/opt/benchmark/node_modules/playwright-core/index.mjs'
import png from '/opt/benchmark/node_modules/pngjs/lib/png-sync.js'
import { createServer } from '/workspace/node_modules/vite/dist/node/index.js'

const server = await createServer({
  root: '/workspace',
  configFile: false,
  cacheDir: '/tmp/anta-benchmark-vite',
  logLevel: 'silent',
  optimizeDeps: {
    noDiscovery: true,
    include: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
  },
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
})

const viewport = { width: 800, height: 600 }
const roles = ['tab', 'button', 'radio', 'switch', 'link', 'option', 'checkbox']

function control(page, name) {
  return roles.map(role => page.getByRole(role, { name, exact: true }))
    .reduce((union, locator) => union.or(locator))
}

async function selectionState(session) {
  const { nodes } = await session.send('Accessibility.getFullAXTree')
  return Object.fromEntries(['A', 'B'].map(name => {
    const node = nodes.find(node => !node.ignored && node.name?.value === name && roles.includes(node.role?.value))
    const active = node?.properties?.some(({ name, value }) => (
      ['selected', 'pressed', 'checked', 'current'].includes(name) && [true, 'true', 'page'].includes(value.value)
    )) === true
    return [name, active]
  }))
}

function difference(a, b) {
  return Math.max(...a.map((value, index) => Math.abs(value - b[index])))
}

function underlineStrength(image, box) {
  const rgb = (x, y) => image.data.subarray((y * image.width + x) * 4, (y * image.width + x) * 4 + 3)
  const left = Math.max(0, Math.ceil(box.x))
  const right = Math.min(image.width, Math.floor(box.x + box.width))
  const top = Math.max(3, Math.floor(box.y + box.height * 0.58))
  const bottom = Math.min(image.height - 3, Math.ceil(box.y + box.height))
  let best = 0
  for (let y = top; y < bottom; y++) {
    let span = 0
    let previous = null
    for (let x = left; x < right; x++) {
      const color = rgb(x, y)
      const contrast = Math.min(difference(color, rgb(x, y - 3)), difference(color, rgb(x, y + 3)))
      span = contrast >= 16 ? previous && difference(color, previous) < 10 ? span + 1 : 1 : 0
      if (span >= 5) best = Math.max(best, contrast)
      previous = color
    }
  }
  return best
}

async function isFocused(locator) {
  return locator.evaluate(element => element.getRootNode().activeElement === element)
}

async function observe(page, session, controls, target, checkFocus) {
  const other = target === 'A' ? 'B' : 'A'
  const text = target === 'A' ? 'One' : 'Two'
  const hiddenText = target === 'A' ? 'Two' : 'One'
  const visible = page.getByText(text, { exact: true })
  const hidden = page.getByText(hiddenText, { exact: true }).filter({ visible: true })
  await visible.filter({ visible: true }).first().waitFor({ timeout: 750 }).catch(error => {
    if (error.name !== 'TimeoutError') throw error
  })
  const selection = await selectionState(session)
  const activeBox = await controls[target].boundingBox()
  const otherBox = await controls[other].boundingBox()
  const shot = png.read(await page.screenshot({ animations: 'disabled' }))
  return {
    selection: selection[target] && !selection[other],
    text: await visible.filter({ visible: true }).count() === 1 && await hidden.count() === 0,
    layout: await checkLayout(activeBox, otherBox, visible.filter({ visible: true })),
    underline: underlineStrength(shot, activeBox) > underlineStrength(shot, otherBox),
    ...(checkFocus ? { focus: await isFocused(controls[target]) } : {}),
  }
}

async function checkLayout(first, second, visibleText) {
  if (!await visibleText.count()) return false
  const text = await visibleText.first().evaluate(node => {
    const range = document.createRange()
    range.selectNodeContents(node)
    const lines = Array.from(range.getClientRects()).filter(rect => rect.width && rect.height)
    return { top: range.getBoundingClientRect().top, lines: new Set(lines.map(rect => rect.top)).size }
  })
  const horizontal = first.x + first.width <= second.x + 1 || second.x + second.width <= first.x + 1
  const overlap = Math.min(first.y + first.height, second.y + second.height) > Math.max(first.y, second.y)
  return horizontal && overlap && text.lines === 1
    && text.top >= Math.max(first.y + first.height, second.y + second.height) - 1
}

function tracksCode(session) {
  const scripts = new Map()
  session.on('Debugger.scriptParsed', script => scripts.set(script.scriptId, script.url))
  return scripts
}

async function fromAnta(session, scripts, origin, tag) {
  const prototype = await session.send('Runtime.evaluate', {
    expression: `customElements.get(${JSON.stringify(tag)})`,
  })
  const objectId = prototype.result.objectId
  if (!objectId) return false
  try {
    const properties = await session.send('Runtime.getProperties', { objectId, ownProperties: true })
    const location = properties.internalProperties?.find(item => item.name === '[[FunctionLocation]]')
    const id = location?.value?.value?.scriptId
    if (!scripts.get(id)) return false
    const url = new URL(scripts.get(id), origin)
    if (url.origin !== origin || !/^\/(?:@fs\/workspace\/)?node_modules\/@antadesign\/anta\/dist\/.+\.js$/.test(url.pathname)) {
      return false
    }
    const { scriptSource } = await session.send('Debugger.getScriptSource', { scriptId: id })
    const response = await fetch(url)
    const withoutMap = text => text.replace(/\n\/\/# sourceMappingURL=.*\s*$/, '').trimEnd()
    return response.ok && withoutMap(scriptSource) === withoutMap(await response.text())
  } finally {
    await session.send('Runtime.releaseObject', { objectId })
  }
}

async function checkUse(session, scripts, origin, controls) {
  if (!await fromAnta(session, scripts, origin, 'a-tabs') || !await fromAnta(session, scripts, origin, 'a-tab')) {
    return false
  }
  const b = await controls.B.elementHandle()
  try {
    return await controls.A.evaluate((a, b) => {
      const strip = a.closest('a-tabs')
      const valid = (element, tag) => element?.localName === tag
        && Object.getPrototypeOf(element) === customElements.get(tag)?.prototype
      return valid(a, 'a-tab') && valid(b, 'a-tab') && valid(strip, 'a-tabs')
        && strip === b.closest('a-tabs')
    }, b)
  } finally {
    await b.dispose()
  }
}

async function pressLeft(page, controls) {
  await controls.B.focus()
  await page.keyboard.press('ArrowLeft')
}

const actions = [
  { name: 'click B', target: 'B', run: async (_page, controls) => controls.B.click() },
  { name: 'ArrowLeft', target: 'A', run: pressLeft },
  { name: 'ArrowRight', target: 'B', run: async page => page.keyboard.press('ArrowRight') },
]

async function diagnostic(page, session, controls, steps) {
  const readState = async () => ({
    selection: await selectionState(session),
    text: await page.getByText(/^(One|Two)$/).filter({ visible: true }).allTextContents(),
  })
  const changedWithRequestBlocked = []
  const skipped = []
  let canReplay = steps.initial.selection && steps.initial.text
  for (const [index, action] of actions.entries()) {
    canReplay &&= steps[action.name].selection && steps[action.name].text
    if (!canReplay) {
      skipped.push(action.name)
      continue
    }
    await page.reload()
    await controls.A.waitFor()
    for (const prefix of actions.slice(0, index)) {
      await prefix.run(page, controls)
    }
    const installed = await controls.A.evaluate(a => {
      const strip = a.closest('a-tabs')
      if (typeof strip?.requestSelect !== 'function') return false
      strip.requestSelect = () => {}
      return true
    })
    if (!installed) return { status: 'unavailable', reason: 'Anta selection hook was absent' }
    const before = await readState()
    await action.run(page, controls)
    if (JSON.stringify(before) !== JSON.stringify(await readState())) changedWithRequestBlocked.push(action.name)
  }
  return { status: skipped.length ? 'partial' : 'measured', changedWithRequestBlocked, skipped }
}

let browser
try {
  await server.listen()
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`
  browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--disable-dev-shm-usage'] })
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' })
  page.setDefaultTimeout(2500)
  const session = await page.context().newCDPSession(page)
  const scripts = tracksCode(session)
  await session.send('Debugger.enable')
  const errors = []
  page.on('pageerror', error => errors.push(String(error)))
  const results = { use: false, behavior: false, behaviorScore: 0, steps: {}, browserErrors: errors, diagnostic: { status: 'not applicable' } }

  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  const controls = { A: control(page, 'A'), B: control(page, 'B') }
  try {
    await controls.A.waitFor()
    await controls.B.waitFor()
  } catch (error) {
    results.controlsError = error.message
  }
  if (!results.controlsError) {
    try {
      results.use = await checkUse(session, scripts, origin, controls)
    } catch (error) {
      results.useError = error.message
    }
    const steps = [
      { name: 'initial', checks: 4, run: async () => observe(page, session, controls, 'A', false) },
      ...actions.map(action => ({
        name: action.name,
        checks: action.name === 'click B' ? 4 : 5,
        run: async () => {
          await action.run(page, controls)
          return observe(page, session, controls, action.target, action.name !== 'click B')
        },
      })),
    ]
    for (const step of steps) {
      try {
        results.steps[step.name] = await step.run()
      } catch (error) {
        results.steps[step.name] = { error: error.message }
      }
    }
    const passed = Object.values(results.steps).flatMap(Object.values).filter(value => value === true).length
    results.behaviorScore = passed / steps.reduce((total, step) => total + step.checks, 0)
    results.behavior = results.behaviorScore === 1
    if (results.use) {
      try {
        results.diagnostic = await diagnostic(page, session, controls, results.steps)
      } catch (error) {
        results.diagnostic = { status: 'unavailable', reason: error.message }
      }
    }
  }
  console.log(JSON.stringify(results))
} finally {
  await browser?.close()
  await server.close()
}
