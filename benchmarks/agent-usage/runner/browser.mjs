import {
  chromium,
  errors,
} from '/opt/benchmark/node_modules/playwright-core/index.mjs'
import { readdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { mergeRendererReports, startRendererSpy } from './renderer-spy.mts'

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

export function addRendererChecks(result, { browser, server, prerender }) {
  const reports = [browser, server, prerender].filter(Boolean)
  if (!reports.length) return result
  const renderer = mergeRendererReports(reports)
  result.diagnostics ??= {}
  result.diagnostics.rendererConfiguration = {
    ...renderer,
    ...(server && { server }),
    ...(prerender && { prerender }),
  }
  if (renderer.issues.length) {
    result.use = false
    ;(result.useFailures ??= []).push(
      ...new Set(renderer.issues.map(({ message }) => message)),
    )
  }
  return result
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
  }
  addRendererChecks(result, {
    browser: shared.rendererConfiguration?.(),
    server: shared.serverRenderer,
    prerender: shared.prerenderRenderer,
  })
  failures.push(...setupFailures)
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
    const rendererConfiguration = await startRendererSpy(session, {
      addInitScript: (content) => page.addInitScript({ content }),
    })
    const errors = []
    page.on('pageerror', (error) => errors.push(String(error)))

    const rules = await packageRules()
    const shared = {
      rendererConfiguration,
      unregistered: new Set(),
      missingStyles: new Set(),
      missingTokens: new Set(),
    }
    const observed = new Map()
    const externalCss = new Map()
    const inspectShared = async () => {
      const inspect = async () => {
        const links = await page.evaluate(() => {
          const hrefs = new Set()
          function collect(root) {
            for (const sheet of root.styleSheets || []) {
              try {
                void sheet.cssRules
              } catch (error) {
                if (error.name !== 'SecurityError') throw error
                if (sheet.href) hrefs.add(sheet.href)
              }
            }
            for (const element of root.querySelectorAll('*'))
              if (element.shadowRoot) collect(element.shadowRoot)
          }
          collect(document)
          return [...hrefs]
        })
        await Promise.all(
          links
            .filter((href) => !externalCss.has(href))
            .map(async (href) => {
              let css = null
              try {
                const response = await page.request.get(href, { timeout: 5000 })
                if (response.ok()) css = await response.text()
              } catch {
                // An unreadable external sheet cannot establish a style failure.
              }
              externalCss.set(href, css)
            }),
        )
        return page.evaluate(
          ({ tags, styles, tokens, external }) => {
            const identity = (globalThis.__antaSharedIdentity ??= {
              prefix: `${Date.now()}-${Math.random()}`,
              next: 0,
              nodes: new WeakMap(),
            })
            function nodeId(element) {
              if (!identity.nodes.has(element))
                identity.nodes.set(
                  element,
                  `${identity.prefix}-${identity.next++}`,
                )
              return identity.nodes.get(element)
            }
            function needsRegistration(element) {
              const tag = element.localName
              if (tag === 'a-text') return element.hasAttribute('expandable')
              if (tag === 'a-box')
                return (
                  element.hasAttribute('observe') ||
                  element.hasAttribute('fade')
                )
              return true
            }
            const removed = (globalThis.__antaSharedRemoved ??= [])
            const observedRoots = (globalThis.__antaSharedRoots ??=
              new WeakSet())
            function observe(root) {
              if (observedRoots.has(root)) return
              observedRoots.add(root)
              new MutationObserver((records) => {
                for (const record of records)
                  for (const node of record.removedNodes) {
                    if (!(node instanceof Element)) continue
                    for (const element of [
                      node,
                      ...node.querySelectorAll('*'),
                    ]) {
                      const tag = element.localName
                      if (!tags.includes(tag) || !needsRegistration(element))
                        continue
                      if (!customElements.get(tag))
                        removed.push({
                          id: nodeId(element),
                          tag,
                          unregistered: true,
                          missingStyles: false,
                          missingTokens: [],
                        })
                    }
                  }
              }).observe(root, { childList: true, subtree: true })
            }
            function flatten(rules, parent = '') {
              return Array.from(rules).flatMap((rule) => {
                if (
                  rule instanceof CSSMediaRule &&
                  !matchMedia(rule.conditionText).matches
                )
                  return []
                if (
                  rule instanceof CSSSupportsRule &&
                  !CSS.supports(rule.conditionText)
                )
                  return []
                if (rule.selectorText && rule.style) {
                  const selectorText = parent
                    ? rule.selectorText.includes('&')
                      ? rule.selectorText.replaceAll('&', `:is(${parent})`)
                      : `:is(${parent}) ${rule.selectorText}`
                    : rule.selectorText
                  return [
                    ...(rule.style.length
                      ? [{ selectorText, style: rule.style }]
                      : []),
                    ...(rule.cssRules
                      ? flatten(rule.cssRules, selectorText)
                      : []),
                  ]
                }
                if (rule.cssRules) return flatten(rule.cssRules, parent)
                if (rule.styleSheet)
                  return flatten(rule.styleSheet.cssRules, parent)
                return []
              })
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
              observe(root)
              const loaded = []
              let inaccessible = false
              for (const sheet of [
                ...(root.styleSheets || []),
                ...(root.adoptedStyleSheets || []),
              ]) {
                if (
                  sheet.disabled ||
                  (sheet.media?.mediaText &&
                    !matchMedia(sheet.media.mediaText).matches)
                )
                  continue
                try {
                  loaded.push(...flatten(sheet.cssRules))
                } catch (error) {
                  if (error.name !== 'SecurityError') throw error
                  const css = external[sheet.href]
                  if (typeof css === 'string' && !/@import\b/i.test(css))
                    loaded.push(...parse(css))
                  else inaccessible = true
                }
              }
              loadedByRoot.set(root, { rules: loaded, inaccessible })
              for (const element of root.querySelectorAll('*'))
                if (element.shadowRoot) addSheets(element.shadowRoot)
            }
            addSheets(document)
            const tokenNames = new Set(
              [...tokens.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]),
            )
            const observations = []
            const parsedStyles = new Map()
            for (const element of elements) {
              const tag = element.localName
              const { rules: loaded, inaccessible } = loadedByRoot.get(
                element.getRootNode(),
              )
              const missingTokens = new Set(),
                checkedTokens = new Set()
              const unregistered =
                needsRegistration(element) &&
                tags.includes(tag) &&
                !customElements.get(tag)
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
                  const reference = parsedStyles
                    .get(source)
                    .filter(matchesElement)
                  if (reference.length) references.push(reference)
                }
              }
              const relevantLoaded = loaded.filter(matchesElement)
              const sameRule = (reference) => {
                // Production CSS can transform values, combine selectors, and reorder declarations.
                const properties = [...reference.style].filter((name) =>
                  reference.style.getPropertyValue(name).trim(),
                )
                if (!properties.length) return true
                return properties.every((name) =>
                  relevantLoaded.some((actual) =>
                    actual.style.getPropertyValue(name).trim(),
                  ),
                )
              }
              const missingStyles =
                !inaccessible &&
                references.some((group) =>
                  group.some((rule) => !sameRule(rule)),
                )
              const computed = getComputedStyle(element)
              for (const rule of loaded) {
                try {
                  if (!element.matches(rule.selectorText)) continue
                } catch {
                  continue
                }
                for (const property of rule.style) {
                  const value = rule.style.getPropertyValue(property)
                  for (const match of value.matchAll(
                    /var\(\s*(--[\w-]+)\s*\)/g,
                  )) {
                    if (!tokenNames.has(match[1])) continue
                    checkedTokens.add(match[1])
                    if (!computed.getPropertyValue(match[1]).trim())
                      missingTokens.add(match[1])
                  }
                }
              }
              observations.push({
                id: nodeId(element),
                tag,
                unregistered,
                missingStyles,
                missingTokens: [...missingTokens],
                checkedTokens: [...checkedTokens],
              })
            }
            return { removed: removed.splice(0), observations }
          },
          { ...rules, external: Object.fromEntries(externalCss) },
        )
      }
      let state
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          state = await inspect()
          break
        } catch (error) {
          if (
            !/Execution context was destroyed|Cannot find context with specified id/.test(
              String(error),
            )
          )
            throw error
          if (attempt === 2) throw error
          await page.waitForLoadState('domcontentloaded')
        }
      }
      for (const element of state.removed) observed.set(element.id, element)
      for (const element of state.observations)
        observed.set(element.id, element)
      shared.unregistered.clear()
      shared.missingStyles.clear()
      shared.missingTokens.clear()
      for (const element of observed.values()) {
        if (element.unregistered) shared.unregistered.add(element.tag)
        if (element.missingStyles) shared.missingStyles.add(element.tag)
        for (const token of element.missingTokens)
          shared.missingTokens.add(token)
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
