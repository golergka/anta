import {
  createUseChecks,
  createSourceChecks,
  validateUse,
} from './use-checks.mjs'

export function createCheck(
  steps,
  diagnostics,
  isInteractionFailure = () => false,
) {
  return async (name, test) => {
    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof test !== 'function'
    ) {
      throw new TypeError(
        'check needs a failure description and a test function',
      )
    }
    if (Object.hasOwn(steps, name))
      throw new Error(`Duplicate behavior check: ${name}`)
    let result
    try {
      result = await test()
    } catch (error) {
      if (!isInteractionFailure(error)) throw error
      steps[name] = false
      ;(diagnostics.interactionErrors ??= {})[name] = error.message
      return false
    }
    if (typeof result !== 'boolean')
      throw new Error(`Invalid check result for ${name}: expected boolean`)
    steps[name] = result
    return result
  }
}

export async function gradeChecks(grader, context) {
  const {
    reload,
    isInteractionFailure = () => false,
    inspectShared = async () => {},
  } = context
  const steps = {}
  const diagnostics = {}
  const sampleCheck = createCheck(steps, diagnostics, isInteractionFailure)
  const check = async (...args) => {
    await inspectShared()
    const result = await sampleCheck(...args)
    await inspectShared()
    return result
  }
  const note = (key, value) => {
    diagnostics[key] = value
  }
  const { useFailures, requireUse, requireAnta } = createUseChecks(
    context.isAnta,
    isInteractionFailure,
  )
  const { sourceFailures, sourceResults, requireSource } =
    createSourceChecks(isInteractionFailure)
  const args = {
    ...context,
    check,
    note,
    requireUse,
    requireAnta,
    requireSource,
  }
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
    if (
      typeof grader?.behavior !== 'function' ||
      typeof grader?.use !== 'function'
    ) {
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
    await inspectShared()
    await reload()
    try {
      use = await grader.use(args)
    } catch (error) {
      if (!isInteractionFailure(error)) throw error
      use = false
      diagnostics.useError = error.message
    }
  }
  await inspectShared()
  const checks = Object.values(steps)
  if (!checks.length || typeof use !== 'boolean')
    throw new Error(
      'Invalid grading result: expected behavior checks and boolean Anta use',
    )
  const behaviorScore = interrupted
    ? 0
    : checks.filter((value) => value === true).length / checks.length
  const { sourceScore: legacySourceScore, useError, ...details } = diagnostics
  if (!use && !useFailures.length) {
    useFailures.push(
      useError
        ? `The Anta-use check could not complete: ${useError}`
        : 'Required Anta usage was not detected.',
    )
  }
  validateUse(use, useFailures)
  const sourceScore = sourceResults.length
    ? Number(sourceResults.every(Boolean))
    : legacySourceScore
  return {
    use,
    behavior: behaviorScore === 1,
    behaviorScore,
    sourceScore,
    steps,
    useFailures,
    sourceFailures,
    diagnostics: details,
    ...(useError && { useError }),
  }
}

export async function runGrader(grader) {
  const { addSharedChecks, withBrowser, navigate, isInteractionFailure } =
    await import('./browser.mjs')
  await withBrowser(
    async ({
      page,
      session,
      origin,
      errors,
      isAnta,
      isAntaStyle,
      inspectShared,
      shared,
    }) => {
      const reload = async () => {
        await navigate(() =>
          page.goto(origin, { waitUntil: 'domcontentloaded' }),
        )
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
        )
      }
      const grade = await gradeChecks(grader, {
        page,
        session,
        reload,
        isAnta,
        isAntaStyle,
        isInteractionFailure,
        inspectShared,
      })
      console.log(JSON.stringify(addSharedChecks(grade, shared, errors)))
    },
  )
}
