import { spawn, spawnSync } from 'node:child_process'
import { createServer } from 'node:net'
import { withBrowser } from './browser.mjs'
import { validateUse } from './use-checks.mjs'

async function productionApp(mode, run) {
  const command = mode === 'next' ? 'next' : 'vite'
  const env = { ...process.env, NEXT_TELEMETRY_DISABLED: '1' }
  const build = spawnSync(`./node_modules/.bin/${command}`, ['build'], { cwd: '/workspace', env, encoding: 'utf8' })
  if (build.status !== 0) throw new Error(([build.stdout, build.stderr].filter(Boolean).join('\n') || 'Build failed').slice(-2000))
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
  const useFailures = []
  const check = async (name, verify) => {
    if (typeof name !== 'string' || !name.trim() || typeof verify !== 'function') {
      throw new TypeError('check needs a failure description and a test function')
    }
    if (Object.hasOwn(steps, name)) throw new Error(`Duplicate behavior check: ${name}`)
    try {
      steps[name] = await verify() === true
    } catch (error) {
      steps[name] = { error: error.message }
    }
  }
  let use = false
  let browserErrors = []
  const run = async appOrigin => withBrowser(async ({ page, origin, errors }) => {
    browserErrors = errors
    const transfers = []
    page.on('requestfinished', request => {
      if (['document', 'script', 'stylesheet', 'image', 'font', 'fetch', 'xhr'].includes(request.resourceType())) {
        transfers.push(request.sizes().then(sizes => sizes.responseBodySize))
      }
    })
    await page.goto(origin, { waitUntil: 'networkidle' })
    const transferredBytes = async () => {
      await page.waitForLoadState('networkidle')
      return (await Promise.all(transfers)).reduce((sum, size) => sum + size, 0)
    }
    const uses = async (names, message) => {
      if (!Array.isArray(names) || !names.length || typeof message !== 'string' || !message.trim()) {
        throw new TypeError('uses needs component names and a failure message')
      }
      const states = await page.evaluate(tags => tags.map(tag => ({
        tag, present: !!document.querySelector(tag), registered: !!customElements.get(tag),
      })), names)
      if (states.some(state => state.present && state.registered)) return true
      const details = states.map(({ tag, present, registered }) =>
        `${tag}: ${!present ? 'not found' : !registered ? 'not registered' : 'found'}`)
      useFailures.push(`${message} ${details.join('; ')}.`)
      return false
    }
    use = await test({ page, origin, check, uses, transferredBytes, diagnostics })
    await check('no browser errors', () => errors.length === 0)
  }, { appOrigin })
  try {
    if (production) await productionApp(production, run)
    else await run()
  } catch (error) {
    steps['app loads'] = { error: error.message }
    if (!useFailures.length && !use) useFailures.push(`Anta use could not be checked: ${error.message}`)
  }
  const values = Object.values(steps)
  const behaviorScore = values.filter(value => value === true).length / values.length
  validateUse(use, useFailures)
  console.log(JSON.stringify({ use, useFailures, behavior: behaviorScore === 1, behaviorScore, steps, diagnostics, browserErrors }))
}
