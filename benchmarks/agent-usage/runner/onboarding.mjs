import { spawn, spawnSync } from 'node:child_process'
import { createServer } from 'node:net'
import { addSharedChecks, isInteractionFailure, withBrowser } from './browser.mjs'
import { createCheck } from './suite.mjs'

class SubmissionBuildError extends Error {}

async function productionApp(mode, run) {
  const command = mode === 'next' ? 'next' : 'vite'
  const env = { ...process.env, NEXT_TELEMETRY_DISABLED: '1' }
  const build = spawnSync(`./node_modules/.bin/${command}`, ['build'], { cwd: '/workspace', env, encoding: 'utf8' })
  if (build.error) throw build.error
  if (build.status === null) throw new Error(`App build process terminated (${build.signal})`)
  if (build.status !== 0) {
    const output = [build.stdout, build.stderr].filter(Boolean).join('\n')
    throw new SubmissionBuildError((output || 'App build failed').slice(-2000))
  }
  const port = await new Promise(resolve => {
    const socket = createServer().listen(0, '127.0.0.1', () => {
      const { port } = socket.address()
      socket.close(() => resolve(port))
    })
  })
  const args = mode === 'next' ? ['start', '-H', '127.0.0.1', '-p', port] :
    ['preview', '--host', '127.0.0.1', '--port', port, '--strictPort']
  const server = spawn(`./node_modules/.bin/${command}`, args, { cwd: '/workspace', env, stdio: 'ignore' })
  const origin = `http://127.0.0.1:${port}`
  try {
    for (let attempt = 0; attempt < 100; attempt++) {
      if (await fetch(origin).then(response => response.ok, () => false)) return await run(origin)
      if (server.exitCode !== null) break
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    throw new Error('The production server did not start')
  } finally {
    server.kill()
  }
}

export async function onboarding(test, { production } = {}) {
  const steps = {}
  const diagnostics = {}
  const sampleCheck = createCheck(steps, diagnostics, isInteractionFailure)
  let use = false
  let browserErrors = []
  let shared
  let interrupted = false
  const run = async appOrigin => withBrowser(async ({ page, origin, errors, inspectShared, shared: browserShared }) => {
    browserErrors = errors
    shared = browserShared
    const check = async (...args) => {
      await inspectShared()
      const result = await sampleCheck(...args)
      await inspectShared()
      return result
    }
    const transfers = []
    page.on('requestfinished', request => {
      if (['document', 'script', 'stylesheet', 'image', 'font', 'fetch', 'xhr'].includes(request.resourceType())) {
        transfers.push(request.sizes().then(sizes => sizes.responseBodySize))
      }
    })
    await page.goto(origin, { waitUntil: 'networkidle' })
    await inspectShared()
    const transferredBytes = async () => {
      await page.waitForLoadState('networkidle')
      return (await Promise.all(transfers)).reduce((sum, size) => sum + size, 0)
    }
    const uses = async names => page.evaluate(tags => tags.some(tag =>
      customElements.get(tag) && document.querySelector(tag)
    ), names)
    try {
      use = await test({ page, origin, check, uses, transferredBytes, diagnostics })
    } catch (error) {
      if (!isInteractionFailure(error)) throw error
      diagnostics.interactionError = error.message
      use = false
      interrupted = true
    }
    await inspectShared()
  }, { appOrigin })
  try {
    if (production) await productionApp(production, run)
    else await run()
  } catch (error) {
    if (!(error instanceof SubmissionBuildError)) throw error
    steps['app loads'] = { error: error.message }
  }
  if (typeof use !== 'boolean') throw new Error('Invalid onboarding grading result')
  const values = Object.values(steps)
  const behaviorScore = interrupted ? 0 : values.filter(value => value === true).length / values.length
  const result = { use, behavior: behaviorScore === 1, behaviorScore, steps, diagnostics, browserErrors }
  console.log(JSON.stringify(shared ? addSharedChecks(result, shared, browserErrors) : result))
}
