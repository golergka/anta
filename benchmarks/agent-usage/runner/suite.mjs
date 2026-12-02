import { withBrowser } from './browser.mjs'

import { createUseChecks, createSourceChecks, validateUse } from './use-checks.mjs'

export async function runGrader(grader) {
  await withBrowser(async ({ page, session, origin, errors, isAnta }) => {
    const reload = async () => {
      await page.goto(origin, { waitUntil: 'domcontentloaded' })
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    }
    const steps = {}
    const diagnostics = {}
    const { useFailures, requireUse, requireAnta } = createUseChecks(isAnta)
    const { sourceFailures, sourceResults, requireSource } = createSourceChecks()
    const check = async (name, test) => {
      if (typeof name !== 'string' || !name.trim() || typeof test !== 'function') {
        throw new TypeError('check needs a failure description and a test function')
      }
      if (Object.hasOwn(steps, name)) throw new Error(`Duplicate behavior check: ${name}`)
      try {
        steps[name] = (await test()) === true
      } catch (error) {
        steps[name] = { error: error.message }
      }
      return steps[name] === true
    }
    const note = (key, value) => {
      if (key === 'sourceScore') throw new Error('Use requireSource to report source failures')
      diagnostics[key] = value
    }
    await reload()
    const use = await grader({ page, session, reload, check, isAnta, note, requireUse, requireAnta, requireSource })
    const checks = Object.values(steps)
    if (!checks.length) {
      throw new Error(`Invalid grading result for ${grader.name}`)
    }
    validateUse(use, useFailures)
    const behaviorScore = checks.filter(value => value === true).length / checks.length
    const sourceScore = sourceResults.length ? Number(sourceResults.every(Boolean)) : undefined
    console.log(JSON.stringify({
      use, behavior: behaviorScore === 1, behaviorScore, sourceScore,
      steps, useFailures, sourceFailures, diagnostics, browserErrors: errors,
    }))
  })
}
