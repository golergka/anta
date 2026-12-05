import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gradeChecks } from '../suite.mjs'

test('separates behavior and use on a fresh page', async () => {
  let state = 0
  const grade = await gradeChecks(
    {
      async behavior({ check }) {
        await check('behavior', () => {
          state = 1
          return true
        })
      },
      async use() {
        return state === 0
      },
    },
    {
      reload: async () => {
        state = 0
      },
    },
  )
  assert.equal(grade.behaviorScore, 1)
  assert.equal(grade.use, true)
})

test('requires both checks and reports use errors independently', async () => {
  await assert.rejects(
    gradeChecks({ behavior() {} }, { reload: async () => {} }),
    /behavior and use/,
  )
  const grade = await gradeChecks(
    {
      async behavior({ check }) {
        await check('behavior', () => true)
      },
      async use() {
        throw new Error('missing control')
      },
    },
    { reload: async () => {}, isInteractionFailure: () => true },
  )
  assert.equal(grade.behaviorScore, 1)
  assert.equal(grade.use, false)
  assert.equal(grade.useError, 'missing control')
})

test('rejects a false Anta-use result without an authored failure', async () => {
  await assert.rejects(
    gradeChecks(
      {
        async behavior({ check }) {
          await check('Control is visible', () => true)
        },
        async use() {
          return false
        },
      },
      { reload: async () => {} },
    ),
    /must provide messages/,
  )
})

test('retains earlier failures when a later use check cannot complete', async () => {
  const grade = await gradeChecks(
    {
      async behavior({ check }) {
        await check('Control is visible', () => true)
      },
      async use({ requireUse }) {
        await requireUse('The menu is missing.', () => false)
        throw new Error('detached control')
      },
    },
    {
      reload: async () => {},
      isInteractionFailure: (error) => error.message === 'detached control',
    },
  )
  assert.deepEqual(grade.useFailures, [
    'The menu is missing.',
    'The Anta-use check could not complete: detached control',
  ])
})

test('checks use when behavior setup fails', async () => {
  const grade = await gradeChecks(
    {
      async behavior() {
        throw new Error('missing control')
      },
      async use() {
        return true
      },
    },
    { reload: async () => {}, isInteractionFailure: () => true },
  )
  assert.equal(grade.behaviorScore, 0)
  assert.equal(grade.use, true)
  assert.equal(grade.diagnostics.interactionError, 'missing control')
})

test('rejects missing use results', async () => {
  await assert.rejects(
    gradeChecks(
      async ({ check }) => {
        await check('behavior', () => true)
        return null
      },
      { reload: async () => {} },
    ),
    /Invalid grading result/,
  )
  await assert.rejects(
    gradeChecks(
      {
        async behavior({ check }) {
          await check('behavior', () => true)
        },
        async use() {},
      },
      { reload: async () => {} },
    ),
    /boolean Anta use/,
  )
})

test('records a failed legacy grader instead of omitting either score', async () => {
  const grade = await gradeChecks(
    async () => {
      throw new Error('missing control')
    },
    { reload: async () => {}, isInteractionFailure: () => true },
  )
  assert.equal(grade.use, false)
  assert.equal(grade.behaviorScore, 0)
  assert.equal(grade.useError, 'missing control')
})

test('surfaces grader programming errors', async () => {
  await assert.rejects(
    gradeChecks(
      {
        async behavior({ check }) {
          await check('broken', () => {
            throw new TypeError('grader defect')
          })
        },
        async use() {
          return true
        },
      },
      { reload: async () => {} },
    ),
    /grader defect/,
  )
})
