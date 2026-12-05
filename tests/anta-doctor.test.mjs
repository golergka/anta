import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'

const command = fileURLToPath(new URL('../scripts/anta-doctor.mjs', import.meta.url))
const run = (...args) => spawnSync(process.execPath, [command, ...args], { encoding: 'utf8' })

test('doctor resolves real export targets, including browser styles', () => {
  const result = run('@antadesign/anta', '@antadesign/anta/elements/a-title.css?raw')
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stderr, '')

  const broken = run('@antadesign/anta/elements/a-missing', '@antadesign/anta/elements/a-button.impl')
  assert.equal(broken.status, 1)
  assert.match(broken.stderr, /a-missing.*no matching file/)
  assert.match(broken.stderr, /a-button\.impl.*no matching file/)
})

test('doctor reports overlapping styles and separate renderer state', () => {
  const result = run('@antadesign/anta', '@antadesign/anta/bundle', '@antadesign/anta/bundle.css',
    '@antadesign/anta/elements/a-button', '@antadesign/anta/elements/a-title.css?raw')
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stderr, /bundle\.css overlaps with @antadesign\/anta\/elements\/a-button/)
  assert.match(result.stderr, /separate renderer state/)
  assert.doesNotMatch(result.stderr, /a-title/)
})

test('browser check names missing registrations once and skips structural tags', () => {
  const result = run('--browser')
  assert.equal(result.status, 0, result.stderr)

  const element = (localName, defined = false) => ({
    localName,
    matches: selector => selector === ':defined' && defined,
  })
  const evaluate = (elements, token) => Array.from(runInNewContext(result.stdout, {
    document: { querySelectorAll: () => elements },
    getComputedStyle: () => ({ getPropertyValue: () => token }),
  }))
  const findings = evaluate([element('a-title'), element('a-icon'), element('a-button'),
    element('a-button'), element('a-tooltip', true)], '')
  assert.equal(findings.length, 2)
  assert.match(findings[0], /Import "@antadesign\/anta\/elements\/a-button"/)
  assert.match(findings[1], /no --anta-seed-brand token/)
  assert.match(evaluate([element('a-button', true)], '#000')[0], /passed/)
  assert.match(evaluate([], '')[0], /No Anta elements/)
})
