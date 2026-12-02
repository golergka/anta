import { withBrowser } from './browser.mjs'

export async function runGrader(grader) {
  await withBrowser(async ({ page, session, origin, errors, isAnta }) => {
    const reload = async () => {
      await page.goto(origin, { waitUntil: 'domcontentloaded' })
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    }
    const steps = {}
    const diagnostics = {}
    const useFailures = []
    const requireUse = async (message, test) => {
      if (typeof message !== 'string' || !message.trim() || typeof test !== 'function') {
        throw new TypeError('requireUse needs a failure message and a test function')
      }
      try {
        if (await test() === true) return true
        useFailures.push(message)
      } catch (error) {
        useFailures.push(`${message} (check could not complete: ${error.message})`)
      }
      return false
    }
    const check = async (name, test) => {
      try {
        steps[name] = (await test()) === true
      } catch (error) {
        steps[name] = { error: error.message }
      }
      return steps[name] === true
    }
    const note = (key, value) => { diagnostics[key] = value }
    await reload()
    const use = await grader({ page, session, reload, check, isAnta, note, requireUse })
    const checks = Object.values(steps)
    if (!checks.length || ![null, true, false].includes(use)) {
      throw new Error(`Invalid grading result for ${grader.name}`)
    }
    const behaviorScore = checks.filter(value => value === true).length / checks.length
    const { sourceScore, ...details } = diagnostics
    console.log(JSON.stringify({
      use, behavior: behaviorScore === 1, behaviorScore, sourceScore,
      steps, useFailures, diagnostics: details, browserErrors: errors,
    }))
  })
}
