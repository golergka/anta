import { chromium, errors } from '/opt/benchmark/node_modules/playwright-core/index.mjs'
import { readdir, readFile } from 'node:fs/promises'

export const { TimeoutError } = errors

export function isInteractionFailure(error) {
  return error instanceof TimeoutError ||
    (error instanceof Error && /^locator\.\w+: Error: strict mode violation:/.test(error.message))
}

export async function navigate(load) {
  try {
    return await load()
  } catch (error) {
    throw new Error('App navigation failed', { cause: error })
  }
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

const installedCss = {
  'a-card': ['elements/a-card.css', 'bundle.css'],
  'a-tag': ['elements/a-tag.css', 'bundle.css'],
}

// Shared checks apply to every sample. Update benchmarks/agent-usage/AGENTS.md
// when their behavior changes: the sample authoring guide describes this contract.
async function elementDefinitions() {
  const directory = '/workspace/node_modules/@antadesign/anta/dist/elements'
  let files
  try { files = await readdir(directory) } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
  const tags = new Set()
  for (const file of files.filter(name => name.endsWith('.js'))) {
    const source = await readFile(`${directory}/${file}`, 'utf8')
    for (const match of source.matchAll(/customElements\.define\(\s*['"](a-[\w-]+)['"]/g)) tags.add(match[1])
  }
  return [...tags]
}

export function addSharedChecks(result, shared, errors) {
  const failures = []
  if (errors.length) failures.push('No uncaught browser errors')
  if (shared.missingStyles) failures.push('Anta elements have author styles')
  result.diagnostics ??= {}
  if (shared.unregistered.size) result.diagnostics.unregisteredAntaElements = [...shared.unregistered].sort()
  if (shared.missingTokens) result.diagnostics.missingAntaTokens = true
  result.browserErrors = errors
  if (failures.length) {
    result.steps ??= {}
    const sampleChecks = Object.values(result.steps).reduce((count, value) => (
      count + (value && typeof value === 'object' ? Object.keys(value).length : 1)
    ), 0)
    for (const name of failures) result.steps[name] = false
    result.diagnostics.sampleBehaviorScore = result.behaviorScore
    // Passing shared checks do not change the weight of sample checks.
    result.behaviorScore *= sampleChecks / (sampleChecks + failures.length)
    result.behavior = false
  }
  return result
}

async function hasInstalledCss(locator, tag, origin) {
  if (!installedCss[tag]) return false
  const paths = installedCss[tag].map(path => `/workspace/node_modules/@antadesign/anta/dist/${path}`)
  const applied = await locator.evaluate((element, paths) => {
    function matches(rules) {
      return Array.from(rules).some(rule => {
        if (rule.selectorText) {
          try { return element.matches(rule.selectorText) } catch { return false }
        }
        return rule.cssRules && matches(rule.cssRules)
      })
    }
    function installed(sheets) {
      return Array.from(sheets).flatMap(sheet => {
        let rules
        try { rules = Array.from(sheet.cssRules) } catch { return [] }
        const imported = installed(rules.map(rule => rule.styleSheet).filter(Boolean))
        if (!matches(rules)) return imported
        const href = sheet.href && new URL(sheet.href)
        if (href && href.origin === location.origin && paths.includes('/workspace' + href.pathname)) {
          return [...imported, { path: '/workspace' + href.pathname }]
        }
        const path = sheet.ownerNode?.getAttribute?.('data-vite-dev-id')
        if (!paths.includes(path)) return imported
        return [...imported, { path, css: sheet.ownerNode.textContent }]
      })
    }
    return installed(element.ownerDocument.styleSheets)
  }, paths)
  const normalize = css => css.replace(/\/\*# sourceMappingURL=[^*]+\*\//g, '').trim()
  for (const { path, css } of applied) {
    const response = await fetch(new URL(path.replace(/^\/workspace/, '') + '?direct', origin))
    if (response.ok && (css === undefined || normalize(css) === normalize(await response.text()))) return true
  }
  return false
}

export async function withBrowser(run, { appOrigin } = {}) {
  const createServer = appOrigin ? null : (await import('/workspace/node_modules/vite/dist/node/index.js')).createServer
  const server = createServer && await createServer({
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

  let browser
  try {
    await server?.listen()
    const origin = appOrigin ?? `http://127.0.0.1:${server.httpServer.address().port}`
    browser = await chromium.launch({ executablePath: '/usr/bin/chromium-headless-shell', args: ['--disable-dev-shm-usage'] })
    const page = await browser.newPage({ viewport: { width: 800, height: 600 }, reducedMotion: 'reduce' })
    page.setDefaultTimeout(2500)
    page.setDefaultNavigationTimeout(15000)
    const session = await page.context().newCDPSession(page)
    const scripts = tracksCode(session)
    await session.send('Debugger.enable')
    const errors = []
    page.on('pageerror', error => errors.push(String(error)))

    const tags = await elementDefinitions()
    const shared = { unregistered: new Set(), missingStyles: false, missingTokens: false }
    const inspectShared = async () => {
      const state = await page.evaluate(tags => {
        const elements = [...document.querySelectorAll('*')].filter(element => element.localName.startsWith('a-'))
        const unregistered = tags.filter(tag => document.querySelector(tag) && !customElements.get(tag))
        const styles = document.styleSheets.length || document.adoptedStyleSheets.length ||
          document.querySelector('[style]')
        return {
          unregistered,
          missingStyles: elements.length > 0 && !styles,
          missingTokens: elements.length > 0 && !getComputedStyle(document.documentElement).getPropertyValue('--bg-2').trim(),
        }
      }, tags)
      for (const tag of state.unregistered) shared.unregistered.add(tag)
      shared.missingStyles = state.missingStyles
      shared.missingTokens = state.missingTokens
    }

    const isAnta = async (locator, tag) => {
      if (await locator.count() !== 1) return false
      if (await locator.evaluate(element => element.localName) !== tag) return false
      if (installedCss[tag]) return hasInstalledCss(locator, tag, origin)
      return await fromAnta(session, scripts, origin, tag) && await locator.evaluate((element, tag) => (
        Object.getPrototypeOf(element) === customElements.get(tag)?.prototype
      ), tag)
    }

    return await run({ page, session, origin, errors, isAnta, inspectShared, shared })
  } finally {
    await browser?.close()
    await server?.close()
  }
}
