import { spawnSync } from 'node:child_process'

import { withBrowser } from './browser.mjs'
const [sample, module] = process.argv.slice(2)
const { graders } = await import(`./${module}`)
const grader = graders[sample]
if (!grader) throw new Error(`No browser grader for ${sample}`)

await withBrowser(async ({ page, session, origin, errors, isAnta }) => {
  const reload = async () => {
    await page.goto(origin, { waitUntil: 'domcontentloaded' })
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  }
  const steps = {}
  const diagnostics = {}
  const check = async (name, test) => {
    try {
      steps[name] = (await test()) === true
    } catch (error) {
      steps[name] = { error: error.message }
    }
    return steps[name] === true
  }
  const note = (key, value) => { diagnostics[key] = value }
  const runTypecheck = async () => {
    const result = spawnSync('node', ['/workspace/node_modules/typescript/bin/tsc', '--noEmit'], {
      cwd: '/workspace',
      encoding: 'utf8',
      timeout: 10000,
    })
    return {
      exitCode: result.status,
      stdout: result.stdout ?? '',
      stderr: result.stderr || result.error?.message || '',
    }
  }

  await reload()
  const use = await grader({ page, session, reload, check, isAnta, note, runTypecheck })
  const checks = Object.values(steps)
  if (!checks.length || ![null, true, false].includes(use)) {
    throw new Error(`Invalid grading result for ${sample}`)
  }
  const behaviorScore = checks.filter(value => value === true).length / checks.length
  const { sourceScore, ...details } = diagnostics
  console.log(JSON.stringify({
    use, behavior: behaviorScore === 1, behaviorScore, sourceScore,
    steps, diagnostics: details, browserErrors: errors,
  }))
})
