import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { once } from 'node:events'
import { setTimeout } from 'node:timers/promises'
import { mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'
import { observePrerender } from '../prerender-spy.mts'
import { startRendererSpy } from '../renderer-spy.mts'
import { attachServerRendererSpy } from '../server-renderer-spy.mts'

const project = process.env.ANTA_RENDERER_TEST_WORKSPACE ?? '/workspace'
const requireProject = createRequire(join(project, 'package.json'))
const requireRunner = createRequire('/opt/benchmark/package.json')
const { chromium } = requireRunner('playwright-core')
const { build } = await import(pathToFileURL(requireProject.resolve('vite')))
const chrome =
  process.env.ANTA_RENDERER_TEST_CHROMIUM ?? '/usr/bin/chromium-headless-shell'
const preact = `import { h, render, Fragment } from 'preact'
  import * as hooks from 'preact/hooks'`
const react = `import { createElement as h } from 'react'
  import { createRoot } from 'react-dom/client'`
const bundle =
  "import { Button, Input, Select, configure } from '@antadesign/anta/bundle'"
const granular = "import { Button, configure } from '@antadesign/anta'"
const mountPreact =
  "render(h(Button, {label: 'Save'}), document.querySelector('main'))"
const mountReact =
  "createRoot(document.querySelector('main')).render(h(Button, {label: 'Save'}))"

const custom = `
  function Fragment({ children }) {
    const fragment = document.createDocumentFragment()
    fragment.append(...children.flat())
    return fragment
  }
  function h(type, props, ...children) {
    if (typeof type === 'function') return type({ ...props, children })
    const element = document.createElement(type)
    element.append(...children.flat())
    return element
  }`

const cases = {
  'react-defaults': [`${react}; ${bundle}; ${mountReact}`, 'passed'],
  'react-wrong-factory': [
    `${react}; ${bundle};
    import { h as preactH, Fragment } from 'preact'
    configure(preactH, Fragment)
    ${mountReact}`,
    'failed',
    'incompatible-factory',
  ],
  'preact-bundle': [
    `${preact}; ${bundle}; configure(h, Fragment, hooks); ${mountPreact}`,
    'passed',
  ],
  'preact-granular': [
    `${preact}; ${granular}; configure(h, Fragment, hooks); ${mountPreact}`,
    'passed',
  ],
  'preact-missing': [
    `${preact}; ${bundle}; ${mountPreact}`,
    'failed',
    'missing-configure',
  ],
  'preact-fragment': [
    `${preact}; ${bundle}; configure(h); ${mountPreact}`,
    'failed',
    'incompatible-fragment',
  ],
  'preact-hooks': [
    `${preact}; ${bundle}; configure(h, Fragment, {});
    render(h(Select, { label: 'Name', options: [] }), document.querySelector('main'))`,
    'failed',
    'missing-hook',
  ],
  'preact-unused-fragment': [
    `${preact}; ${bundle}; configure(h);
    render(h(Input, { label: 'Name' }), document.querySelector('main'))`,
    'passed',
  ],
  'preact-other-instance': [
    `${preact}; ${bundle};
    import { configure as configureGranular } from '@antadesign/anta'
    configureGranular(h, Fragment, hooks); ${mountPreact}`,
    'failed',
    'wrong-instance',
  ],
  'preact-configure-bundle-only': [
    `${preact}; ${granular};
    import { configure as configureBundle } from '@antadesign/anta/bundle'
    configureBundle(h, Fragment, hooks); ${mountPreact}`,
    'failed',
    'wrong-instance',
  ],
  'preact-late': [
    `${preact}; ${bundle}; try { ${mountPreact} } catch {};
    configure(h, Fragment, hooks); ${mountPreact}`,
    'failed',
    'configured-late',
  ],
  'preact-elements': [
    `${preact}; import '@antadesign/anta/bundle';
    render(h('a-button', {}, 'Save'), document.querySelector('main'))`,
    'unobserved',
  ],
  'custom-renderer': [
    `${custom}; ${bundle}; configure(h, Fragment, {});
    document.querySelector('main').append(Button({ label: 'Save' }))`,
    'indeterminate',
  ],
  'custom-missing': [
    `${bundle};
    document.querySelector('main').appendChild(Button({ label: 'Save' }))`,
    'failed',
    'missing-configure',
  ],
  'custom-invalid': [
    `${custom}; ${bundle}; configure(null, Fragment, {});
    document.querySelector('main').append(Button({ label: 'Save' }))`,
    'failed',
    'invalid-factory',
  ],
  'opaque-runtime': [
    `${bundle};
    document.querySelector('main').textContent = String(Boolean(Button({ label: 'Save' })))`,
    'indeterminate',
  ],
}

async function fixture(run) {
  const workspace = await mkdtemp(join(tmpdir(), 'anta-renderer-test-'))
  try {
    await symlink(
      join(project, 'node_modules'),
      join(workspace, 'node_modules'),
      'dir',
    )
    await run(workspace)
  } finally {
    await rm(workspace, { force: true, recursive: true })
  }
}

async function browserCases(workspace, cases, alias) {
  const input = await Promise.all(
    Object.entries(cases).map(async ([name, [source]]) => {
      const app = `${name}.mjs`
      const html = join(workspace, `${name}.html`)
      await writeFile(join(workspace, app), source)
      await writeFile(
        html,
        `<!doctype html><main></main><script type="module" src="/${app}"></script>`,
      )
      return html
    }),
  )
  const dist = join(workspace, alias ? 'compat' : 'dist')
  await build({
    root: workspace,
    configFile: false,
    logLevel: 'silent',
    resolve: { alias, preserveSymlinks: true },
    build: { outDir: dist, rolldownOptions: { input } },
  })
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname
    const file = await readFile(join(dist, path)).catch(() => null)
    if (!file) {
      response.writeHead(404).end()
      return
    }
    response
      .writeHead(200, {
        'Content-Type': path.endsWith('.html')
          ? 'text/html'
          : 'text/javascript',
      })
      .end(file)
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const browser = await chromium.launch({
    executablePath: chrome,
    args: ['--disable-dev-shm-usage'],
  })
  try {
    for (const [name, [, status, issue]] of Object.entries(cases)) {
      const page = await browser.newPage()
      try {
        const session = await page.context().newCDPSession(page)
        await session.send('Debugger.enable')
        const snapshot = await startRendererSpy(session, {
          addInitScript: (content) => page.addInitScript({ content }),
        })
        await page.goto(
          `http://127.0.0.1:${server.address().port}/${name}.html`,
        )
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
        )
        const grade = snapshot()
        assert.equal(grade.status, status, `${name}: ${JSON.stringify(grade)}`)
        if (issue)
          assert.ok(
            grade.issues.some(({ code }) => code === issue),
            `${name}: ${JSON.stringify(grade)}`,
          )
        else assert.deepEqual(grade.issues, [], name)
        if (name === 'custom-renderer' || name === 'preact-compat')
          assert.equal(await page.locator('a-button').count(), 1, name)
      } finally {
        await page.close()
      }
    }
  } finally {
    await browser.close()
    server.close()
  }
}

test('renderer spy observes Vite production builds', () =>
  fixture((workspace) => browserCases(workspace, cases)))

test('real Preact compatibility aliases need no configure call', () =>
  fixture((workspace) =>
    browserCases(
      workspace,
      { 'preact-compat': [`${preact}; ${bundle}; ${mountPreact}`, 'passed'] },
      [{ find: /^react$/, replacement: 'preact/compat' }],
    ),
  ))

async function runServer(workspace, code) {
  const filename = join(workspace, 'server.mjs')
  await writeFile(filename, code)
  const child = spawn(
    process.execPath,
    ['--inspect-brk=127.0.0.1:0', filename],
    {
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  )
  const timeout = new AbortController()
  try {
    const rendered = once(child.stdout, 'data', { signal: timeout.signal })
    const spy = await attachServerRendererSpy(child)
    try {
      const [data] = await Promise.race([
        rendered,
        setTimeout(5000, [], { signal: timeout.signal }),
      ])
      assert.ok(data, 'Server did not emit rendered output')
      return { markup: String(data), grade: await spy.snapshot() }
    } finally {
      spy.close()
    }
  } finally {
    timeout.abort()
    child.kill()
  }
}

test('Node inspector observes server renderer configuration independently', () =>
  fixture(async (workspace) => {
    const { markup, grade } = await runServer(
      workspace,
      `
      ${bundle}
      import * as React from 'react'
      import { renderToString } from 'react-dom/server'
      configure(React.createElement, React.Fragment, React)
      console.log(renderToString(React.createElement(Button, { label: 'Save' })))`,
    )
    assert.match(markup, /<a-button/)
    assert.equal(grade.status, 'passed', JSON.stringify(grade))
    assert.equal(grade.instances[0].realm, 'server')
    assert.equal(grade.instances[0].configurations.length, 1)

    const bad = await runServer(
      workspace,
      `
      ${bundle}
      import * as React from 'react'
      import { renderToString } from 'react-dom/server'
      configure(undefined, React.Fragment, React)
      try {
        renderToString(React.createElement(Button, { label: 'Save' }))
      } catch {
        console.log('render failed')
      }`,
    )
    assert.equal(bad.grade.status, 'failed', JSON.stringify(bad.grade))
    assert.ok(bad.grade.issues.some(({ code }) => code === 'invalid-factory'))
  }))

test('prerender spy observes CommonJS chunks in forked processes and worker threads', () =>
  fixture(async (workspace) => {
    const parent = join(workspace, 'build.mjs')
    await writeFile(
      parent,
      `
      import { fork } from 'node:child_process'
      import { once } from 'node:events'
      import { Worker } from 'node:worker_threads'
      const entry = new URL('./dist/worker.cjs', import.meta.url)
      const child = fork(entry)
      const thread = new Worker(entry)
      await Promise.all([once(child, 'exit'), once(thread, 'exit')])
    `,
    )
    await writeFile(
      join(workspace, 'worker.mjs'),
      `
      ${bundle}
      import * as React from 'react'
      import { renderToString } from 'react-dom/server'
      import { isMainThread } from 'node:worker_threads'
      configure(isMainThread ? React.createElement : null, React.Fragment, React)
      try {
        console.log(renderToString(React.createElement(Button, { label: 'Save' })))
      } catch (error) {
        if (isMainThread) throw error
      }
    `,
    )
    await build({
      root: workspace,
      configFile: false,
      logLevel: 'silent',
      resolve: { preserveSymlinks: true },
      build: {
        lib: {
          entry: join(workspace, 'worker.mjs'),
          formats: ['cjs'],
          fileName: () => 'worker.cjs',
        },
        rolldownOptions: {
          external: ['react', 'react-dom/server', 'node:worker_threads'],
        },
      },
    })
    const { result, prerender } = observePrerender(process.env, (env) =>
      spawnSync(process.execPath, [parent], {
        env,
        encoding: 'utf8',
        timeout: 15000,
      }),
    )
    assert.equal(result.status, 0, result.stderr)
    assert.match(result.stdout, /<a-button/)
    assert.equal(prerender.status, 'failed', JSON.stringify(prerender))
    assert.deepEqual(
      prerender.issues.map(({ code }) => code),
      ['invalid-factory'],
    )
    assert.deepEqual(
      prerender.instances
        .map(({ realm, factories }) => [realm, factories[0]])
        .sort(),
      [
        ['prerender', 'invalid'],
        ['prerender', 'react'],
      ],
    )
  }))
