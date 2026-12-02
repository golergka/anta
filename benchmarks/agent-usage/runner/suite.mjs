import { addSharedChecks, isInteractionFailure, navigate, withBrowser } from './browser.mjs'

export function createCheck(steps, diagnostics) {
  return async (name, test) => {
    let result
    try {
      result = await test()
    } catch (error) {
      if (!isInteractionFailure(error)) throw error
      steps[name] = false
      const failures = diagnostics.interactionErrors ??= {}
      failures[name] = error.message
      return false
    }
    if (typeof result !== 'boolean') throw new Error(`Invalid check result for ${name}: expected boolean`)
    steps[name] = result
    return result
  }
}

export async function runGrader(grader) {
  await withBrowser(async ({ page, session, origin, errors, isAnta, inspectShared, shared }) => {
    const reload = async () => {
      await navigate(() => page.goto(origin, { waitUntil: 'domcontentloaded' }))
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    }
    const steps = {}
    const diagnostics = {}
    const sampleCheck = createCheck(steps, diagnostics)
    const check = async (...args) => {
      await inspectShared()
      const result = await sampleCheck(...args)
      await inspectShared()
      return result
    }
    const note = (key, value) => { diagnostics[key] = value }
    await reload()
    let use
    let interrupted = false
    try {
      use = await grader({ page, session, reload, check, isAnta, note })
    } catch (error) {
      if (!isInteractionFailure(error)) throw error
      interrupted = true
      use = null
      diagnostics.interactionError = error.message
    }
    await inspectShared()
    const checks = Object.values(steps)
    if ((!checks.length && !interrupted) || ![null, true, false].includes(use)) {
      throw new Error(`Invalid grading result for ${grader.name}`)
    }
    const behaviorScore = interrupted ? 0 : checks.filter(value => value === true).length / checks.length
    const { sourceScore, ...details } = diagnostics
    console.log(JSON.stringify(addSharedChecks({
      use, behavior: behaviorScore === 1, behaviorScore, sourceScore,
      steps, diagnostics: details, browserErrors: errors,
    }, shared, errors)))
  })
}
