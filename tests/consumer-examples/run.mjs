import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../..', import.meta.url))
const template = resolve(root, 'tests/consumers/templates/preact')
const { chromium } = createRequire(new URL('../../site/package.json', import.meta.url))('playwright')
const workspace = await mkdtemp(join(tmpdir(), 'anta-example-consumer-'))
let server, browser
const run = (command, args, cwd = workspace) => execFileSync(command, args, { cwd, stdio: 'inherit' })
try {
  run('npm', ['pack', '--ignore-scripts', '--pack-destination', workspace], root)
  const { readdir } = await import('node:fs/promises')
  const tarball = (await readdir(workspace)).find(name => name.endsWith('.tgz'))
  assert.ok(tarball)
  const app = join(workspace, 'app')
  await cp(template, app, { recursive: true })
  run('npm', ['ci', '--no-audit', '--no-fund'], app)
  run('npm', ['install', '--no-save', '--package-lock=false', '--no-audit', '--no-fund', join(workspace, tarball), '@types/react@19.3.0'], app)
  const names = ['button', 'checkbox', 'input']
  for (const name of names) {
    const docs = await readFile(join(app, `node_modules/@antadesign/anta/docs/components/${name}.md`), 'utf8')
    const code = docs.match(/## Complete example\n\n[^\n]+\n\n```tsx\n([\s\S]*?)\n```/)?.[1]
    assert.ok(code, `Packed ${name} docs include a complete example`)
    assert.equal(code.trim(), (await readFile(join(root, `tests/consumer-examples/examples/${name}.tsx`), 'utf8')).trim())
    const declaration = await readFile(join(app, `node_modules/@antadesign/anta/dist/components/${name[0].toUpperCase() + name.slice(1)}.d.ts`), 'utf8')
    assert.ok(declaration.includes(`docs/components/${name}.md`), `${name} declaration points to the example`)
    await writeFile(join(app, `${name}.tsx`), code)
  }
  await writeFile(join(app, 'styles.d.ts'), "declare module '*.css'\n")
  run(join(root, 'node_modules/.bin/tsc'), ['--noEmit', '--moduleResolution', 'bundler', '--module', 'esnext', '--target', 'es2022', '--jsx', 'react-jsx', '--skipLibCheck', '--strict', 'styles.d.ts', ...names.map(name => `${name}.tsx`)], app)
  await writeFile(join(app, 'main.jsx'), `import { render } from 'preact'\nimport Button from './button'\nimport Checkbox from './checkbox'\nimport Input from './input'\nconst examples = { button: Button, checkbox: Checkbox, input: Input }\nconst App = examples[new URLSearchParams(location.search).get('example')]\nrender(<App />, document.getElementById('app'))\n`)
  run('npm', ['run', 'build'], app)
  server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '0'], { cwd: app, stdio: ['ignore', 'pipe', 'inherit'] })
  const origin = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Preview did not start')), 20000)
    server.on('exit', code => reject(new Error(`Preview exited: ${code}`)))
    server.stdout.on('data', chunk => {
      const match = String(chunk).match(/http:\/\/127\.0\.0\.1:\d+\//)
      if (match) { clearTimeout(timer); resolve(match[0]) }
    })
  })
  browser = await chromium.launch({ headless: true, channel: process.env.CAPTURE_TEST_BROWSER_CHANNEL || 'chrome' })
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  for (const name of names) {
    await page.goto(`${origin}?example=${name}`)
    assert.equal(await page.evaluate(tag => !!customElements.get(`a-${tag}`), name), true, `${name} registered`)
    const control = page.locator(`a-${name}`)
    assert.ok(await control.evaluate(el => el.getBoundingClientRect().height > 0 && getComputedStyle(el).display !== 'inline'), `${name} styled`)
    if (name === 'button') {
      await page.getByRole('button', { name: 'Count: 0' }).click()
      await page.getByRole('button', { name: 'Count: 1' }).focus()
      await page.keyboard.press('Enter')
      await page.getByRole('button', { name: 'Count: 2' }).waitFor()
    } else if (name === 'checkbox') {
      await page.getByRole('checkbox', { name: 'Email updates' }).click()
      await page.getByText('Updates enabled').waitFor()
      await page.keyboard.press('Space')
      await page.getByText('Updates disabled').waitFor()
    } else {
      const input = page.locator('a-input input')
      assert.equal(await input.evaluate(el => el.ariaLabelledByElements?.[0]?.textContent), 'Name')
      await input.fill('Ada')
      await page.getByText('Hello, Ada!').waitFor()
    }
    console.log(`PASS packed ${name} example`)
  }
  assert.deepEqual(errors, [], 'No browser errors')
} finally {
  if (browser) await browser.close()
  if (server) server.kill()
  await rm(workspace, { recursive: true, force: true })
}
