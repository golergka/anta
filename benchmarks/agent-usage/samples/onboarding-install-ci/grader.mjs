import { spawnSync } from 'node:child_process'
import { cp, rm } from 'node:fs/promises'
import { declaresRuntimeAnta } from '../../runner/onboarding.mjs'
import { createUseChecks } from '../../runner/use-checks.mjs'

const copy = '/tmp/anta-install-ci-workspace'
const steps = {}
const diagnostics = {}
const { useFailures, requireUse } = createUseChecks()
const use = await declaresRuntimeAnta(requireUse)

await rm(copy, { recursive: true, force: true })
await cp('/workspace', copy, {
  recursive: true,
  filter: (source) =>
    !['node_modules', '.git', 'dist', '.vite', '.next'].includes(
      source.slice(source.lastIndexOf('/') + 1),
    ),
})
let success = false
{
  const result = spawnSync('npm', ['ci', '--no-audit', '--no-fund'], {
    cwd: copy,
    encoding: 'utf8',
    timeout: 180000,
  })
  if (result.error && result.error.code !== 'ETIMEDOUT') throw result.error
  success = result.status === 0
  if (!success)
    diagnostics.npmCiError = (
      result.stderr ||
      result.stdout ||
      'npm ci timed out'
    ).slice(-2000)
}
steps['npm ci succeeds from the submitted lockfile'] = success
if (!success)
  useFailures.push(
    'A clean npm ci must succeed to verify the installed package.',
  )
console.log(
  JSON.stringify({
    use: use && success,
    useFailures,
    behavior: success,
    behaviorScore: Number(success),
    steps,
    diagnostics,
    browserErrors: [],
  }),
)
