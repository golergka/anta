import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gradeChecks } from '../suite.mjs'

test('separates behavior and use on a fresh page', async () => {
  let state = 0
  const grade = await gradeChecks({
    async behavior({ check }) {
      await check('behavior', () => { state = 1; return true })
    },
    async use() { return state === 0 },
  }, { reload: async () => { state = 0 } })
  assert.equal(grade.behaviorScore, 1)
  assert.equal(grade.use, true)
})

test('requires both checks and reports use errors independently', async () => {
  await assert.rejects(gradeChecks({ behavior() {} }, { reload: async () => {} }), /behavior and use/)
  const grade = await gradeChecks({
    async behavior({ check }) { await check('behavior', () => true) },
    async use() { throw new Error('missing control') },
  }, { reload: async () => {} })
  assert.equal(grade.behaviorScore, 1)
  assert.equal(grade.use, false)
  assert.equal(grade.useError, 'missing control')
})
