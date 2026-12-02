export function createCheck(steps, diagnostics, isInteractionFailure = () => false) {
  return async (name, test) => {
    let result
    try {
      result = await test()
    } catch (error) {
      if (!isInteractionFailure(error)) throw error
      steps[name] = false
      ;(diagnostics.interactionErrors ??= {})[name] = error.message
      return false
    }
    if (typeof result !== 'boolean') throw new Error(`Invalid check result for ${name}: expected boolean`)
    steps[name] = result
    return result
  }
}

export async function gradeChecks(grader, context) {
  const { reload, isInteractionFailure = () => false } = context
  const steps = {}
  const diagnostics = {}
  const check = createCheck(steps, diagnostics, isInteractionFailure)
  const note = (key, value) => { diagnostics[key] = value }
  const args = { ...context, check, note }
  await reload()
  let use
  let interrupted = false
  if (typeof grader === 'function') {
    try {
      use = await grader(args)
    } catch (error) {
      if (!isInteractionFailure(error)) throw error
      interrupted = true
      steps['behavior setup'] = false
      diagnostics.interactionError = error.message
      diagnostics.useError = error.message
      use = false
    }
  } else {
    if (typeof grader?.behavior !== 'function' || typeof grader?.use !== 'function') {
      throw new Error('A grader must define behavior and use checks')
    }
    try {
      await grader.behavior(args)
    } catch (error) {
      if (!isInteractionFailure(error)) throw error
      interrupted = true
      steps['behavior setup'] = false
      diagnostics.interactionError = error.message
    }
    await reload()
    try {
      use = await grader.use({ ...context, note })
    } catch (error) {
      if (!isInteractionFailure(error)) throw error
      use = false
      diagnostics.useError = error.message
    }
  }
  const checks = Object.values(steps)
  if (!checks.length || typeof use !== 'boolean') throw new Error('Invalid grading result: expected behavior checks and boolean Anta use')
  const behaviorScore = interrupted ? 0 : checks.filter(value => value === true).length / checks.length
  const { sourceScore, useError, ...details } = diagnostics
  return { use, behavior: behaviorScore === 1, behaviorScore, sourceScore,
    steps, diagnostics: details, ...(useError && { useError }) }
}

export async function runGrader(grader) {
  const { withBrowser, navigate, isInteractionFailure } = await import('./browser.mjs')
  await withBrowser(async ({ page, session, origin, errors, isAnta, isAntaStyle }) => {
    const reload = async () => {
      await navigate(() => page.goto(origin, { waitUntil: 'domcontentloaded' }))
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    }
    const grade = await gradeChecks(grader, { page, session, reload, isAnta, isAntaStyle, isInteractionFailure })
    console.log(JSON.stringify({ ...grade, browserErrors: errors }))
  })
}
