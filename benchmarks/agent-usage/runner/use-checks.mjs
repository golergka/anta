export function validateUse(use, failures) {
  if (![null, true, false].includes(use))
    throw new TypeError('Invalid Anta-use result')
  if (
    !Array.isArray(failures) ||
    failures.some((message) => typeof message !== 'string' || !message.trim())
  ) {
    throw new TypeError('Each Anta-use failure needs a nonempty message')
  }
  if (
    (use === false && !failures.length) ||
    (use !== false && failures.length)
  ) {
    throw new Error(
      'Failed Anta-use checks must provide messages and agree with the use result',
    )
  }
}

export function createUseChecks(isAnta, isInteractionFailure = () => false) {
  const useFailures = []
  const requireUse = async (message, test) => {
    if (
      typeof message !== 'string' ||
      !message.trim() ||
      typeof test !== 'function'
    ) {
      throw new TypeError(
        'requireUse needs a failure message and a test function',
      )
    }
    try {
      if ((await test()) === true) return true
      useFailures.push(message)
    } catch (error) {
      if (!isInteractionFailure(error)) throw error
      useFailures.push(
        `${message} (check could not complete: ${error.message})`,
      )
    }
    return false
  }
  const requireAnta = async (locator, tag, description) => {
    if (typeof description !== 'string' || !description.trim()) {
      throw new TypeError(
        'requireAnta needs a description of the required element',
      )
    }
    let count
    try {
      count = await locator.count()
    } catch (error) {
      if (!isInteractionFailure(error)) throw error
      return requireUse(`Could not locate the ${description} (${tag}).`, () => {
        throw error
      })
    }
    if (count !== 1) {
      return requireUse(
        `Expected one ${description} (${tag}); found ${count}.`,
        () => false,
      )
    }
    let actualTag
    try {
      actualTag = await locator.evaluate((element) => element.localName)
    } catch (error) {
      if (!isInteractionFailure(error)) throw error
      return requireUse(
        `Could not inspect the ${description} (${tag}).`,
        () => {
          throw error
        },
      )
    }
    if (actualTag !== tag) {
      return requireUse(
        `Expected the ${description} to be ${tag}; found ${actualTag}.`,
        () => false,
      )
    }
    if (!['a-card', 'a-tag'].includes(tag)) {
      let registered
      try {
        registered = await locator.evaluate(
          (element, name) =>
            !!customElements.get(name) &&
            Object.getPrototypeOf(element) ===
              customElements.get(name).prototype,
          tag,
        )
      } catch (error) {
        if (!isInteractionFailure(error)) throw error
        return requireUse(
          `Could not inspect registration of the ${description} (${tag}).`,
          () => {
            throw error
          },
        )
      }
      if (!registered) {
        return requireUse(
          `The ${description} (${tag}) is not registered as a custom element.`,
          () => false,
        )
      }
    }
    const required = ['a-card', 'a-tag'].includes(tag)
      ? 'styles'
      : 'implementation'
    return requireUse(
      `The ${description} (${tag}) does not use the installed Anta ${required}.`,
      () => isAnta(locator, tag),
    )
  }
  return { useFailures, requireUse, requireAnta }
}

export function createSourceChecks(isInteractionFailure = () => false) {
  const sourceFailures = []
  const sourceResults = []
  const requireSource = async (message, test) => {
    if (
      typeof message !== 'string' ||
      !message.trim() ||
      typeof test !== 'function'
    ) {
      throw new TypeError(
        'requireSource needs a failure message and a test function',
      )
    }
    try {
      const passed = (await test()) === true
      sourceResults.push(passed)
      if (!passed) sourceFailures.push(message)
      return passed
    } catch (error) {
      if (!isInteractionFailure(error)) throw error
      sourceResults.push(false)
      sourceFailures.push(
        `${message} (check could not complete: ${error.message})`,
      )
      return false
    }
  }
  return { sourceFailures, sourceResults, requireSource }
}
