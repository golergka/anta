import { spawn, spawnSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:net'
import { once } from 'node:events'
import {
  addRendererChecks,
  addSharedChecks,
  isInteractionFailure,
  withBrowser,
} from './browser.mjs'
import { validateUse } from './use-checks.mjs'
import { createCheck } from './suite.mjs'
import { observePrerender } from './prerender-spy.mts'
import { unavailableRenderer } from './renderer-spy.mts'
import { attachServerRendererSpy } from './server-renderer-spy.mts'

export class SubmissionBuildError extends Error {
  constructor(message, prerender) {
    super(message)
    this.prerender = prerender
  }
}

export async function declaresRuntimeAnta(requireUse) {
  return requireUse(
    'Declare @antadesign/anta in package.json dependencies.',
    async () => {
      let manifest
      try {
        manifest = JSON.parse(await readFile('/workspace/package.json', 'utf8'))
      } catch (error) {
        if (error.code === 'ENOENT' || error instanceof SyntaxError)
          return false
        throw error
      }
      const version = manifest?.dependencies?.['@antadesign/anta']
      return typeof version === 'string' && version.trim().length > 0
    },
  )
}

export async function productionApp(mode, run) {
  const command = mode === 'next' ? 'next' : 'vite'
  const buildCommand =
    mode === 'project-build' ? 'npm' : `./node_modules/.bin/${command}`
  const buildArgs = mode === 'project-build' ? ['run', 'build'] : ['build']
  const env = { ...process.env, NEXT_TELEMETRY_DISABLED: '1' }
  const runBuild = (buildEnv) =>
    spawnSync(buildCommand, buildArgs, {
      cwd: '/workspace',
      env: buildEnv,
      encoding: 'utf8',
    })
  const { result: build, prerender } =
    mode === 'next'
      ? observePrerender(env, runBuild)
      : { result: runBuild(env) }
  if (build.error) throw build.error
  if (build.status === null)
    throw new Error(`App build process terminated (${build.signal})`)
  if (build.status !== 0) {
    const output = [build.stdout, build.stderr].filter(Boolean).join('\n')
    throw new SubmissionBuildError(
      (output || 'App build failed').slice(-2000),
      prerender,
    )
  }
  const port = await new Promise((resolve) => {
    const socket = createServer().listen(0, '127.0.0.1', () => {
      const { port } = socket.address()
      socket.close(() => resolve(port))
    })
  })
  const args =
    mode === 'next'
      ? ['start', '-H', '127.0.0.1', '-p', port]
      : ['preview', '--host', '127.0.0.1', '--port', port, '--strictPort']
  const spawnServer = (inspect = false) =>
    spawn(
      inspect ? process.execPath : `./node_modules/.bin/${command}`,
      inspect
        ? [
            '--inspect-brk=127.0.0.1:0',
            './node_modules/next/dist/bin/next',
            ...args,
          ]
        : args,
      {
        cwd: '/workspace',
        env,
        stdio: inspect ? ['ignore', 'ignore', 'pipe'] : 'ignore',
      },
    )
  let server = spawnServer(mode === 'next')
  let serverRenderer
  const origin = `http://127.0.0.1:${port}`
  try {
    if (mode === 'next') {
      try {
        serverRenderer = await attachServerRendererSpy(server)
      } catch {
        if (server.exitCode === null && server.signalCode === null) {
          const exited = once(server, 'exit')
          server.kill()
          await exited
        }
        server = spawnServer()
        serverRenderer = { snapshot: unavailableRenderer, close() {} }
      }
    }
    for (let attempt = 0; attempt < 100; attempt++) {
      if (
        // Any HTTP response establishes readiness. Grade the submitted page
        // separately, including a route that responds with an error.
        await fetch(origin, {
          redirect: 'manual',
          signal: AbortSignal.timeout(1000),
        }).then(
          async (response) => {
            await response.body?.cancel()
            return true
          },
          () => false,
        )
      )
        return await run(origin, {
          readServerRenderer: serverRenderer?.snapshot,
          prerender,
        })
      if (server.exitCode !== null) break
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
    throw new Error('The production server did not start')
  } finally {
    serverRenderer?.close()
    server.kill()
  }
}

export async function onboarding(test, { production } = {}) {
  const steps = {}
  const diagnostics = {}
  const useFailures = []
  const sampleCheck = createCheck(steps, diagnostics, isInteractionFailure)
  let use = false
  let browserErrors = []
  let shared
  let interrupted = false
  let failedPrerender
  const run = async (appOrigin, { readServerRenderer, prerender } = {}) => {
    await withBrowser(
      async ({
        page,
        origin,
        errors,
        inspectShared,
        shared: browserShared,
      }) => {
        browserErrors = errors
        shared = browserShared
        const check = async (...args) => {
          await inspectShared()
          const result = await sampleCheck(...args)
          await inspectShared()
          return result
        }
        const transfers = []
        page.on('requestfinished', (request) => {
          if (
            [
              'document',
              'script',
              'stylesheet',
              'image',
              'font',
              'fetch',
              'xhr',
            ].includes(request.resourceType())
          ) {
            transfers.push(
              request.sizes().then((sizes) => sizes.responseBodySize),
            )
          }
        })
        const response = await page.goto(origin, { waitUntil: 'networkidle' })
        if (response && response.status() >= 400) {
          const error = `The submitted page returned HTTP ${response.status()}.`
          steps['app loads'] = { error }
          useFailures.push(`Anta use could not be checked: ${error}`)
          return
        }
        await inspectShared()
        const transferredBytes = async () => {
          await page.waitForLoadState('networkidle')
          return (await Promise.all(transfers)).reduce(
            (sum, size) => sum + size,
            0,
          )
        }
        const uses = async (names, message, locator) => {
          if (
            !Array.isArray(names) ||
            !names.length ||
            typeof message !== 'string' ||
            !message.trim()
          ) {
            throw new TypeError(
              'uses needs component names and a failure message',
            )
          }
          if (locator) {
            const states = await locator.filter({ visible: true }).evaluateAll(
              (elements, tags) =>
                elements.map((element) => {
                  for (let current = element; current;) {
                    const tag = current.localName
                    if (tags.includes(tag)) {
                      const constructor = customElements.get(tag)
                      return {
                        tag,
                        registered:
                          !!constructor && current instanceof constructor,
                      }
                    }
                    current =
                      current.parentElement ?? current.getRootNode().host
                  }
                  return { tag: element.localName, registered: false }
                }),
              names,
            )
            if (states.length !== 1) {
              useFailures.push(
                `${message} Found ${states.length} visible controls.`,
              )
              return false
            }
            const [state] = states
            if (state.registered) return true
            const details = names.includes(state.tag)
              ? `${state.tag} is not registered.`
              : `Found ${state.tag}, expected ${names.join(' or ')}.`
            useFailures.push(`${message} ${details}`)
            return false
          }
          const states = await page.evaluate(
            (tags) =>
              tags.map((tag) => ({
                tag,
                present: !!document.querySelector(tag),
                registered: !!customElements.get(tag),
              })),
            names,
          )
          if (states.some((state) => state.present && state.registered))
            return true
          const details = states.map(
            ({ tag, present, registered }) =>
              `${tag}: ${!present ? 'not found' : !registered ? 'not registered' : 'found'}`,
          )
          useFailures.push(`${message} ${details.join('; ')}.`)
          return false
        }
        try {
          use = await test({
            page,
            origin,
            check,
            uses,
            transferredBytes,
            diagnostics,
          })
        } catch (error) {
          if (!isInteractionFailure(error)) throw error
          diagnostics.interactionError = error.message
          useFailures.push(`Anta use could not be checked: ${error.message}`)
          use = false
          interrupted = true
        }
        await inspectShared()
      },
      { appOrigin },
    )
    if (readServerRenderer) shared.serverRenderer = await readServerRenderer()
    shared.prerenderRenderer = prerender
  }
  try {
    if (production) await productionApp(production, run)
    else await run()
  } catch (error) {
    if (!(error instanceof SubmissionBuildError)) throw error
    failedPrerender = error.prerender
    steps['app loads'] = { error: error.message }
    if (!useFailures.length && !use)
      useFailures.push(`Anta use could not be checked: ${error.message}`)
  }
  if (typeof use !== 'boolean')
    throw new Error('Invalid onboarding grading result')
  const values = Object.values(steps)
  const behaviorScore = interrupted
    ? 0
    : values.filter((value) => value === true).length / values.length
  validateUse(use, useFailures)
  const result = {
    use,
    useFailures,
    behavior: behaviorScore === 1,
    behaviorScore,
    steps,
    diagnostics,
    browserErrors,
  }
  console.log(
    JSON.stringify(
      shared
        ? addSharedChecks(result, shared, browserErrors)
        : addRendererChecks(result, { prerender: failedPrerender }),
    ),
  )
}
