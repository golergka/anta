import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createUseChecks, validateUse } from '../use-checks.mjs'

const locator = (count, registered = true, tag = 'a-menu') => ({
  count: async () => count,
  evaluate: async (_fn, name) => (name ? registered : tag),
})

test('use checks require an authored message', async () => {
  const { requireUse, requireAnta } = createUseChecks(async () => true)
  await assert.rejects(
    requireUse('', () => false),
    /failure message/,
  )
  await assert.rejects(requireAnta(locator(1), 'a-menu', ''), /description/)
})

test('a failed use score cannot omit its failure message', () => {
  assert.throws(() => validateUse(false, []), /must provide messages/)
  assert.throws(
    () => validateUse(true, ['failure']),
    /agree with the use result/,
  )
  assert.throws(() => validateUse(false, ['']), /nonempty message/)
  assert.doesNotThrow(() => validateUse(false, ['missing menu']))
  assert.doesNotThrow(() => validateUse(null, []))
})

test('independent failures retain their specific reasons', async () => {
  const { requireUse, requireAnta, useFailures } = createUseChecks(
    async () => false,
  )
  const checks = await Promise.all([
    requireAnta(locator(0), 'a-menu', 'actions menu'),
    requireAnta(locator(1, false, 'a-dialog'), 'a-dialog', 'settings dialog'),
    requireAnta(locator(1, true, 'a-button'), 'a-button', 'save button'),
    requireUse('The title region is missing.', () => false),
  ])
  assert.deepEqual(checks, [false, false, false, false])
  assert.deepEqual(
    new Set(useFailures),
    new Set([
      'Expected one actions menu (a-menu); found 0.',
      'The settings dialog (a-dialog) is not registered as a custom element.',
      'The save button (a-button) does not use the installed Anta implementation.',
      'The title region is missing.',
    ]),
  )
})

test('a different element reports its actual tag', async () => {
  const { requireAnta, useFailures } = createUseChecks(async () => false)
  await requireAnta(locator(1, true, 'button'), 'a-button', 'save button')
  assert.deepEqual(useFailures, [
    'Expected the save button to be a-button; found button.',
  ])
})

test('exceptions include the requirement and do not prevent later checks', async () => {
  const { requireUse, useFailures } = createUseChecks(
    async () => true,
    (error) => error.message === 'detached',
  )
  await requireUse('The title is missing.', () => {
    throw new Error('detached')
  })
  await assert.rejects(
    requireUse('Invalid grader', () => {
      throw new TypeError('bad locator')
    }),
    /bad locator/,
  )
  await requireUse('The footer is missing.', () => false)
  assert.deepEqual(useFailures, [
    'The title is missing. (check could not complete: detached)',
    'The footer is missing.',
  ])
})

test('passing checks do not add failures', async () => {
  const { requireAnta, useFailures } = createUseChecks(async () => true)
  assert.equal(await requireAnta(locator(1), 'a-menu', 'actions menu'), true)
  assert.deepEqual(useFailures, [])
})

test('source checks require messages and collect all failures', async () => {
  const { createSourceChecks } = await import('../use-checks.mjs')
  const { requireSource, sourceFailures, sourceResults } = createSourceChecks()
  await assert.rejects(
    requireSource('', () => false),
    /failure message/,
  )
  await requireSource('The header is missing.', () => false)
  await requireSource('The footer is missing.', () => false)
  assert.deepEqual(sourceResults, [false, false])
  assert.deepEqual(sourceFailures, [
    'The header is missing.',
    'The footer is missing.',
  ])
})
