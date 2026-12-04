import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const tarball = resolve(process.argv[2] || '')
if (!process.argv[2] || !existsSync(tarball)) throw new Error('Pass the published Anta tarball path')
const root = mkdtempSync(join(tmpdir(), 'anta-npm-guidance-'))
const emptyConfig = join(root, 'npmrc')
writeFileSync(emptyConfig, '')
const env = { ...process.env, npm_config_userconfig: emptyConfig, npm_config_globalconfig: join(root, 'global-npmrc') }
for (const key of Object.keys(env)) if (/^npm_config_/i.test(key) && !['npm_config_userconfig', 'npm_config_globalconfig'].includes(key)) delete env[key]
const run = (cmd, args, cwd, extra = {}) => {
  const r = spawnSync(cmd, args, { cwd, env: { ...env, ...extra }, encoding: 'utf8' })
  if (r.error || r.status !== 0) throw new Error(`${cmd} ${args.join(' ')}: ${r.error || r.stderr}`)
  return { stdout: r.stdout.trim(), stderr: r.stderr.trim() }
}
const pack = dir => {
  const result = JSON.parse(run('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', root], dir).stdout)[0]
  return join(root, result.filename)
}
const src = join(root, 'src')
mkdirSync(src)
run('tar', ['-xzf', tarball, '-C', src], root)
const pkgdir = join(src, 'package')
const manifest = join(pkgdir, 'package.json')
const original = JSON.parse(readFileSync(manifest))
const guidance = 'Read https://anta.design/llms.txt for Anta documentation.'
const outputs = []
function test(label, spec, options = {}) {
  const dir = join(root, label)
  mkdirSync(dir)
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: `consumer-${label}`, version: '1.0.0', private: true, ...(options.ci ? { dependencies: { [options.depName || '@antadesign/anta']: `file:${spec}` } } : {}) }))
  if (options.ci) run('npm', ['install', '--package-lock-only', '--ignore-scripts'], dir)
  const marker = join(dir, 'lifecycle-marker')
  const args = options.ci ? ['ci'] : ['install', spec]
  if (options.ignore) args.push('--ignore-scripts')
  if (options.foreground) args.push('--foreground-scripts')
  if (options.quiet) args.push('--loglevel=error')
  const out = run('npm', args, dir, { ANTA_TEST_MARKER: marker })
  if (options.repeat) run('npm', args, dir, { ANTA_TEST_MARKER: marker })
  const result = options.repeat ? run('npm', args, dir, { ANTA_TEST_MARKER: marker }) : out
  outputs.push({ label, command: `npm ${args.map(a => a === spec ? '<tarball>' : a).join(' ')}`, ...result, marker: existsSync(marker), guidanceVisible: `${result.stdout}\n${result.stderr}`.includes(guidance) })
}
test('published', tarball)
const variants = {
  metadata: { description: guidance, homepage: 'https://anta.design/llms.txt', funding: 'https://anta.design/llms.txt', scripts: {} },
  lifecycle: { scripts: { postinstall: `node -e "require('node:fs').writeFileSync(process.env.ANTA_TEST_MARKER, 'ran');console.log('${guidance}');console.error('${guidance}')"` } },
  deprecated: { deprecated: guidance, scripts: {} },
}
for (const [variant, changes] of Object.entries(variants)) {
  writeFileSync(manifest, JSON.stringify({ ...original, ...changes }, null, 2))
  const candidate = pack(pkgdir)
  test(`${variant}-direct`, candidate)
  test(`${variant}-ci`, candidate, { ci: true })
  test(`${variant}-ignored`, candidate, { ignore: true })
  test(`${variant}-ci-ignored`, candidate, { ci: true, ignore: true })
  if (variant === 'deprecated') {
    test(`${variant}-quiet`, candidate, { quiet: true })
    test(`${variant}-repeat`, candidate, { repeat: true })
  }
  if (variant === 'lifecycle') test(`${variant}-foreground`, candidate, { foreground: true })
  const wrapper = join(root, `wrapper-${variant}`)
  mkdirSync(wrapper)
  writeFileSync(join(wrapper, 'package.json'), JSON.stringify({ name: `anta-wrapper-${variant}`, version: '1.0.0', dependencies: { '@antadesign/anta': `file:${candidate}` } }))
  const wrapperTar = pack(wrapper)
  test(`${variant}-transitive`, wrapperTar)
  test(`${variant}-transitive-ci`, wrapperTar, { ci: true, depName: `anta-wrapper-${variant}` })
  test(`${variant}-transitive-ignored`, wrapperTar, { ignore: true })
}
console.log(JSON.stringify({ node: process.version, npm: run('npm', ['--version'], root).stdout, root, outputs }, null, 2))
