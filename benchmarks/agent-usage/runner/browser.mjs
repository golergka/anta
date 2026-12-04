import {
  chromium,
  errors,
} from '/opt/benchmark/node_modules/playwright-core/index.mjs'
import { readdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

export const { TimeoutError } = errors

export function isInteractionFailure(error) {
  return (
    error instanceof TimeoutError ||
    (error instanceof Error &&
      /^locator\.\w+: Error: strict mode violation:/.test(error.message))
  )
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
  session.on('Debugger.scriptParsed', (script) =>
    scripts.set(script.scriptId, script.url),
  )
  return scripts
}

async function fromAnta(session, scripts, origin, tag) {
  const prototype = await session.send('Runtime.evaluate', {
    expression: `customElements.get(${JSON.stringify(tag)})`,
  })
  const objectId = prototype.result.objectId
  if (!objectId) return false
  try {
    const properties = await session.send('Runtime.getProperties', {
      objectId,
      ownProperties: true,
    })
    const location = properties.internalProperties?.find(
      (item) => item.name === '[[FunctionLocation]]',
    )
    const id = location?.value?.value?.scriptId
    if (!scripts.get(id)) return false
    const url = new URL(scripts.get(id), origin)
    if (
      url.origin !== origin ||
      !/^\/(?:@fs\/workspace\/)?node_modules\/@antadesign\/anta\/dist\/.+\.js$/.test(
        url.pathname,
      )
    ) {
      return false
    }
    const { scriptSource } = await session.send('Debugger.getScriptSource', {
      scriptId: id,
    })
    const response = await fetch(url)
    const withoutMap = (text) =>
      text.replace(/\n\/\/# sourceMappingURL=.*\s*$/, '').trimEnd()
    return (
      response.ok &&
      withoutMap(scriptSource) === withoutMap(await response.text())
    )
  } finally {
    await session.send('Runtime.releaseObject', { objectId })
  }
}

const installedCss = {
  'a-card': ['elements/a-card.css', 'bundle.css'],
  'a-tag': ['elements/a-tag.css', 'bundle.css'],
  'a-text': ['elements/a-text.css', 'bundle.css'],
}

// Shared checks apply to every sample. Update benchmarks/agent-usage/AGENTS.md
// when their behavior changes: the sample authoring guide describes this contract.
async function packageRules() {
  const dist = '/workspace/node_modules/@antadesign/anta/dist'
  const directory = `${dist}/elements`
  let files
  try {
    files = await readdir(directory)
  } catch (error) {
    if (error.code === 'ENOENT') return { tags: [], styles: {}, tokens: '' }
    throw error
  }
  const tags = new Set()
  const styles = {}
  // Use the installed entries so bundle and granular imports share one contract.
  for (const file of files.filter((name) => name.endsWith('.js'))) {
    const source = await readFile(`${directory}/${file}`, 'utf8')
    for (const match of source.matchAll(
      /customElements\.define\(\s*['"](a-[\w-]+)['"]\s*,\s*(\w+)/g,
    )) {
      // Compatibility classes with no implementation do not require registration.
      const empty = new RegExp(
        `class\\s+${match[2]}\\s+extends\\s+\\w+\\s*\\{\\s*\\}`,
      )
      if (!empty.test(source)) tags.add(match[1])
    }
    if (!/^a-[\w-]+\.js$/.test(file)) continue
    const entry = file.slice(0, -3)
    const imports = [...source.matchAll(/import\s*['"]([^'"]+\.css)['"]/g)].map(
      (match) => match[1],
    )
    styles[entry] = await Promise.all(
      imports.map((path) => readFile(resolve(directory, path), 'utf8')),
    )
  }
  const tokens = await readFile(`${dist}/tokens.css`, 'utf8')
  return { tags: [...tags], styles, tokens }
}

export function addSharedChecks(
  result,
  shared,
  errors,
  setupMode = process.env.ANTA_GRADER_SETUP_MODE,
) {
  const failures = []
  const setupFailures = []
  const setupUseFailures = []
  if (errors.length)
    failures.push(
      `No uncaught browser errors: ${[...new Set(errors)].join('; ')}`,
    )
  if (shared.unregistered.size) {
    setupFailures.push(
      `Anta elements registered: ${[...shared.unregistered].sort().join(', ')}`,
    )
    for (const tag of [...shared.unregistered].sort())
      setupUseFailures.push({
        tag,
        category: 'registration',
        message: `The Anta element ${tag} is not registered.`,
      })
  }
  if (shared.missingStyles.size) {
    setupFailures.push(
      `Anta component styles loaded: ${[...shared.missingStyles].sort().join(', ')}`,
    )
    for (const tag of [...shared.missingStyles].sort())
      setupUseFailures.push({
        tag,
        category: 'styles',
        message: `The installed Anta styles are not loaded for ${tag}.`,
      })
  }
  if (shared.missingTokens.size) {
    setupFailures.push(
      `Anta tokens available: ${[...shared.missingTokens].sort().join(', ')}`,
    )
    for (const token of [...shared.missingTokens].sort())
      setupUseFailures.push({
        tag: token,
        category: 'tokens',
        message: `The Anta token ${token} is not available.`,
      })
  }
  result.diagnostics ??= {}
  result.browserErrors = errors
  if (setupFailures.length && setupMode === 'preconfigured') {
    result.diagnostics.antaSetupFailures = setupFailures
    result.use = false
    result.useFailures ??= []
    for (const { tag, category, message } of setupUseFailures) {
      const tagPattern = new RegExp(`(?:^|[^\\w-])${tag}(?![\\w-])`)
      const alreadyReported = result.useFailures.some(
        (failure) =>
          tagPattern.test(failure) &&
          (category === 'registration'
            ? failure.includes('not registered')
            : category === 'styles'
              ? failure.includes('styles')
              : failure.includes('token')),
      )
      if (!alreadyReported) result.useFailures.push(message)
    }
  } else {
    failures.push(...setupFailures)
  }
  if (failures.length) {
    result.steps ??= {}
    const sampleChecks = Object.values(result.steps).reduce(
      (count, value) =>
        count +
        (value && typeof value === 'object' ? Object.keys(value).length : 1),
      0,
    )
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
  const paths = installedCss[tag].map(
    (path) => `/workspace/node_modules/@antadesign/anta/dist/${path}`,
  )
  const applied = await locator.evaluate((element, paths) => {
    function matches(rules) {
      return Array.from(rules).some((rule) => {
        if (rule.selectorText) {
          try {
            return element.matches(rule.selectorText)
          } catch {
            return false
          }
        }
        return rule.cssRules && matches(rule.cssRules)
      })
    }
    function installed(sheets) {
      return Array.from(sheets).flatMap((sheet) => {
        let rules
        try {
          rules = Array.from(sheet.cssRules)
        } catch {
          return []
        }
        const imported = installed(
          rules.map((rule) => rule.styleSheet).filter(Boolean),
        )
        if (!matches(rules)) return imported
        const href = sheet.href && new URL(sheet.href)
        if (
          href &&
          href.origin === location.origin &&
          paths.includes('/workspace' + href.pathname)
        ) {
          return [...imported, { path: '/workspace' + href.pathname }]
        }
        const path = sheet.ownerNode?.getAttribute?.('data-vite-dev-id')
        if (!paths.includes(path)) return imported
        return [...imported, { path, css: sheet.ownerNode.textContent }]
      })
    }
    return installed(element.ownerDocument.styleSheets)
  }, paths)
  const normalize = (css) =>
    css.replace(/\/\*# sourceMappingURL=[^*]+\*\//g, '').trim()
  for (const { path, css } of applied) {
    const response = await fetch(
      new URL(path.replace(/^\/workspace/, '') + '?direct', origin),
    )
    if (
      response.ok &&
      (css === undefined || normalize(css) === normalize(await response.text()))
    )
      return true
  }
  return false
}

export async function withBrowser(run, { appOrigin } = {}) {
  const createServer = appOrigin
    ? null
    : (await import('/workspace/node_modules/vite/dist/node/index.js'))
        .createServer
  const server =
    createServer &&
    (await createServer({
      root: '/workspace',
      configFile: false,
      cacheDir: '/tmp/anta-benchmark-vite',
      logLevel: 'silent',
      optimizeDeps: {
        noDiscovery: true,
        include: [
          'react',
          'react-dom',
          'react-dom/client',
          'react/jsx-runtime',
          'react/jsx-dev-runtime',
        ],
      },
      server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
    }))

  let browser
  try {
    await server?.listen()
    const origin =
      appOrigin ?? `http://127.0.0.1:${server.httpServer.address().port}`
    browser = await chromium.launch({
      executablePath: '/usr/bin/chromium-headless-shell',
      args: ['--disable-dev-shm-usage'],
    })
    const page = await browser.newPage({
      viewport: { width: 800, height: 600 },
      reducedMotion: 'reduce',
    })
    page.setDefaultTimeout(2500)
    page.setDefaultNavigationTimeout(15000)
    const session = await page.context().newCDPSession(page)
    const scripts = tracksCode(session)
    await session.send('Debugger.enable')
    const errors = []
    page.on('pageerror', (error) => errors.push(String(error)))

    const rules = await packageRules()
    const shared = {
      unregistered: new Set(),
      missingStyles: new Set(),
      missingTokens: new Set(),
    }
    const inspectShared = async () => {
      const state = await page.evaluate(({ tags, styles, tokens }) => {
        function flatten(rules) {
          return Array.from(rules).flatMap((rule) =>
            rule.selectorText && rule.style
              ? [rule]
              : rule.cssRules
                ? flatten(rule.cssRules)
                : rule.styleSheet
                  ? flatten(rule.styleSheet.cssRules)
                  : [],
          )
        }
        function parse(css) {
          const sheet = new CSSStyleSheet()
          sheet.replaceSync(css)
          return flatten(sheet.cssRules)
        }
        function collect(root) {
          const children = [...root.querySelectorAll('*')]
          return children.flatMap((element) => [
            element,
            ...(element.shadowRoot ? collect(element.shadowRoot) : []),
          ])
        }
        const elements = collect(document).filter(
          (element) =>
            element.localName.startsWith('a-') ||
            element.hasAttribute('data-anta'),
        )
        const loadedByRoot = new Map()
        function addSheets(root) {
          const loaded = []
          for (const sheet of [
            ...(root.styleSheets || []),
            ...(root.adoptedStyleSheets || []),
          ]) {
            try {
              loaded.push(...flatten(sheet.cssRules))
            } catch (error) {
              if (error.name !== 'SecurityError') throw error
            }
          }
          loadedByRoot.set(root, loaded)
          for (const element of root.querySelectorAll('*'))
            if (element.shadowRoot) addSheets(element.shadowRoot)
        }
        addSheets(document)
        const tokenNames = new Set(
          [...tokens.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]),
        )
        const missingStyles = new Set(),
          missingTokens = new Set(),
          unregistered = new Set(),
          checkedTokens = new Set()
        const parsedStyles = new Map()
        for (const element of elements) {
          const tag = element.localName
          const loaded = loadedByRoot.get(element.getRootNode())
          // Text and Box need their class only for their optional browser behavior.
          const needsClass =
            tag === 'a-text'
              ? element.hasAttribute('expandable')
              : tag === 'a-box'
                ? element.hasAttribute('observe') ||
                  element.hasAttribute('fade')
                : true
          if (needsClass && tags.includes(tag) && !customElements.get(tag))
            unregistered.add(tag)
          const tagSelector = tag.startsWith('a-')
            ? new RegExp(`(^|[^\\w-])${tag}(?![\\w-])`)
            : null
          const matchesElement = (rule) => {
            const relevant = tagSelector
              ? tagSelector.test(rule.selectorText)
              : rule.selectorText.includes('data-anta')
            try {
              return relevant && element.matches(rule.selectorText)
            } catch {
              return false
            }
          }
          const references = []
          for (const [entry, sources] of Object.entries(styles)) {
            if (
              tag.startsWith('a-') &&
              tag !== entry &&
              !tag.startsWith(`${entry}-`)
            )
              continue
            for (const source of sources) {
              if (!parsedStyles.has(source))
                parsedStyles.set(source, parse(source))
              const reference = parsedStyles.get(source).filter(matchesElement)
              if (reference.length) references.push(reference)
            }
          }
          const relevantLoaded = loaded.filter(matchesElement)
          const sameRule = (reference, actual) => {
            // Production CSS can combine selectors and reorder declarations.
            const properties = [...reference.style].filter((name) =>
              reference.style.getPropertyValue(name).trim(),
            )
            if (!properties.length) return false
            const matches = properties.filter((name) => {
              const normalize = (value) => value.replace(/\s+/g, '')
              return (
                normalize(reference.style.getPropertyValue(name)) ===
                  normalize(actual.style.getPropertyValue(name)) &&
                reference.style.getPropertyPriority(name) ===
                  actual.style.getPropertyPriority(name)
              )
            })
            const custom = properties.filter((name) => name.startsWith('--'))
            return custom.length
              ? matches.some((name) => name.startsWith('--'))
              : matches.length >= Math.min(2, properties.length)
          }
          if (
            references.some(
              (group) =>
                !group.some((rule) =>
                  relevantLoaded.some((actual) => sameRule(rule, actual)),
                ),
            )
          )
            missingStyles.add(tag)
          const computed = getComputedStyle(element)
          for (const rule of loaded) {
            try {
              if (!element.matches(rule.selectorText)) continue
            } catch {
              continue
            }
            for (const property of rule.style) {
              const value = rule.style.getPropertyValue(property)
              // A fallback can supply the value without the token.
              if (/var\(\s*--[\w-]+\s*,/.test(value)) continue
              for (const match of value.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) {
                if (!tokenNames.has(match[1])) continue
                checkedTokens.add(match[1])
                if (!computed.getPropertyValue(match[1]).trim())
                  missingTokens.add(match[1])
              }
            }
          }
        }
        return {
          present: elements.map((element) => element.localName),
          unregistered: [...unregistered],
          missingStyles: [...missingStyles],
          missingTokens: [...missingTokens],
          checkedTokens: [...checkedTokens],
        }
      }, rules)
      for (const tag of state.present) {
        if (state.unregistered.includes(tag)) shared.unregistered.add(tag)
        else shared.unregistered.delete(tag)
        if (state.missingStyles.includes(tag)) shared.missingStyles.add(tag)
        else shared.missingStyles.delete(tag)
      }
      for (const token of state.checkedTokens) {
        if (state.missingTokens.includes(token)) shared.missingTokens.add(token)
        else shared.missingTokens.delete(token)
      }
    }

    const isAnta = async (locator, tag) => {
      if ((await locator.count()) !== 1) return false
      if ((await locator.evaluate((element) => element.localName)) !== tag)
        return false
      if (installedCss[tag] && tag !== 'a-text')
        return hasInstalledCss(locator, tag, origin)
      return (
        (await fromAnta(session, scripts, origin, tag)) &&
        (await locator.evaluate(
          (element, tag) =>
            Object.getPrototypeOf(element) ===
            customElements.get(tag)?.prototype,
          tag,
        ))
      )
    }

    const isAntaStyle = async (locator, tag) =>
      (await locator.count()) === 1 &&
      (await locator.evaluate((element) => element.localName)) === tag &&
      (await hasInstalledCss(locator, tag, origin))

    return await run({
      page,
      session,
      origin,
      errors,
      isAnta,
      isAntaStyle,
      inspectShared,
      shared,
    })
  } finally {
    await browser?.close()
    await server?.close()
  }
}
