export async function gradeChecks(grader, context) {
  const { reload } = context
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
  const args = { ...context, check, note }
  await reload()
  let use
  if (typeof grader === 'function') {
    try {
      use = await grader(args)
    } catch (error) {
      steps['behavior setup'] = { error: error.message }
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
      steps['behavior setup'] = { error: error.message }
    }
    await reload()
    try {
      use = await grader.use({ ...context, note })
      if (typeof use !== 'boolean') throw new TypeError('The Anta use check must return a boolean')
    } catch (error) {
      use = false
      diagnostics.useError = error.message
    }
  }
  const checks = Object.values(steps)
  if (!checks.length || typeof use !== 'boolean') {
    throw new Error('Invalid grading result')
  }
  const behaviorScore = checks.filter(value => value === true).length / checks.length
  const { sourceScore, useError, ...details } = diagnostics
  return { use, behavior: behaviorScore === 1, behaviorScore, sourceScore,
    steps, diagnostics: details, ...(useError && { useError }) }
}

export async function runGrader(grader) {
  const { withBrowser } = await import('./browser.mjs')
  await withBrowser(async ({ page, session, origin, errors, isAnta, isAntaStyle }) => {
    const reload = async () => {
      await page.goto(origin, { waitUntil: 'domcontentloaded' })
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    }
    const grade = await gradeChecks(grader, { page, session, reload, isAnta, isAntaStyle })
    console.log(JSON.stringify({ ...grade, browserErrors: errors }))
  })
}
