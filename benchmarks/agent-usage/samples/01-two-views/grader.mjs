import png from '/opt/benchmark/node_modules/pngjs/lib/png-sync.js'

import {
  TimeoutError,
  addSharedChecks,
  isInteractionFailure,
  withBrowser,
  navigate,
} from '../../runner/browser.mjs'
import { createUseChecks, validateUse } from '../../runner/use-checks.mjs'

const roles = ['tab', 'button', 'radio', 'switch', 'link', 'option', 'checkbox']

function control(page, name) {
  return roles
    .map((role) => page.getByRole(role, { name, exact: true }))
    .reduce((union, locator) => union.or(locator))
}

async function selectionState(session) {
  const { nodes } = await session.send('Accessibility.getFullAXTree')
  return Object.fromEntries(
    ['A', 'B'].map((name) => {
      const node = nodes.find(
        (node) =>
          !node.ignored &&
          node.name?.value === name &&
          roles.includes(node.role?.value),
      )
      const active =
        node?.properties?.some(
          ({ name, value }) =>
            ['selected', 'pressed', 'checked', 'current'].includes(name) &&
            [true, 'true', 'page'].includes(value.value),
        ) === true
      return [name, active]
    }),
  )
}

function difference(a, b) {
  return Math.max(...a.map((value, index) => Math.abs(value - b[index])))
}

function underlineStrength(image, box) {
  const rgb = (x, y) =>
    image.data.subarray(
      (y * image.width + x) * 4,
      (y * image.width + x) * 4 + 3,
    )
  const left = Math.max(0, Math.ceil(box.x))
  const right = Math.min(image.width, Math.floor(box.x + box.width))
  const top = Math.max(3, Math.floor(box.y + box.height * 0.58))
  const bottom = Math.min(image.height - 3, Math.ceil(box.y + box.height))
  let best = 0
  for (let y = top; y < bottom; y++) {
    let span = 0
    let previous = null
    for (let x = left; x < right; x++) {
      const color = rgb(x, y)
      const contrast = Math.min(
        difference(color, rgb(x, y - 3)),
        difference(color, rgb(x, y + 3)),
      )
      span =
        contrast >= 16
          ? previous && difference(color, previous) < 10
            ? span + 1
            : 1
          : 0
      if (span >= 5) best = Math.max(best, contrast)
      previous = color
    }
  }
  return best
}

async function isFocused(locator) {
  return locator.evaluate(
    (element) => element.getRootNode().activeElement === element,
  )
}

async function observe(page, session, controls, target, checkFocus) {
  const other = target === 'A' ? 'B' : 'A'
  const text = target === 'A' ? 'One' : 'Two'
  const hiddenText = target === 'A' ? 'Two' : 'One'
  const visible = page.getByText(text, { exact: true })
  const hidden = page
    .getByText(hiddenText, { exact: true })
    .filter({ visible: true })
  await visible
    .filter({ visible: true })
    .first()
    .waitFor({ timeout: 750 })
    .catch((error) => {
      if (!(error instanceof TimeoutError)) throw error
    })
  const selection = await selectionState(session)
  const activeBox = await controls[target].boundingBox()
  const otherBox = await controls[other].boundingBox()
  const shot = png.read(await page.screenshot({ animations: 'disabled' }))
  return {
    selection: selection[target] && !selection[other],
    text:
      (await visible.filter({ visible: true }).count()) === 1 &&
      (await hidden.count()) === 0,
    layout: Boolean(
      activeBox &&
      otherBox &&
      (await checkLayout(
        activeBox,
        otherBox,
        visible.filter({ visible: true }),
      )),
    ),
    underline: Boolean(
      activeBox &&
      otherBox &&
      underlineStrength(shot, activeBox) > underlineStrength(shot, otherBox),
    ),
    ...(checkFocus ? { focus: await isFocused(controls[target]) } : {}),
  }
}

async function checkLayout(first, second, visibleText) {
  if (!(await visibleText.count())) return false
  const text = await visibleText.first().evaluate((node) => {
    const range = document.createRange()
    range.selectNodeContents(node)
    const lines = Array.from(range.getClientRects()).filter(
      (rect) => rect.width && rect.height,
    )
    return {
      top: range.getBoundingClientRect().top,
      lines: new Set(lines.map((rect) => rect.top)).size,
    }
  })
  const horizontal =
    first.x + first.width <= second.x + 1 ||
    second.x + second.width <= first.x + 1
  const overlap =
    Math.min(first.y + first.height, second.y + second.height) >
    Math.max(first.y, second.y)
  return (
    horizontal &&
    overlap &&
    text.lines === 1 &&
    text.top >= Math.max(first.y + first.height, second.y + second.height) - 1
  )
}

async function checkUse(requireAnta, requireUse, controls) {
  const strip = controls.A.locator('xpath=ancestor::a-tabs[1]')
  const checks = await Promise.all([
    requireAnta(controls.A, 'a-tab', 'Anta tab A'),
    requireAnta(controls.B, 'a-tab', 'Anta tab B'),
    requireAnta(strip, 'a-tabs', 'Anta tab strip containing A'),
  ])
  if ((await strip.count()) === 1 && (await controls.B.count()) === 1) {
    const ancestor = await strip.elementHandle()
    try {
      checks.push(
        await requireUse(
          'Tabs A and B must belong to the same Anta tab strip.',
          () =>
            controls.B.evaluate(
              (element, parent) => element.closest('a-tabs') === parent,
              ancestor,
            ),
        ),
      )
    } finally {
      await ancestor.dispose()
    }
  }
  return checks.every(Boolean)
}

async function pressLeft(page, controls) {
  await controls.B.focus()
  await page.keyboard.press('ArrowLeft')
}

const actions = [
  {
    name: 'click B',
    target: 'B',
    run: async (_page, controls) => controls.B.click(),
  },
  { name: 'ArrowLeft', target: 'A', run: pressLeft },
  {
    name: 'ArrowRight',
    target: 'B',
    run: async (page) => page.keyboard.press('ArrowRight'),
  },
]

async function diagnostic(page, session, controls, steps) {
  const readState = async () => ({
    selection: await selectionState(session),
    text: await page
      .getByText(/^(One|Two)$/)
      .filter({ visible: true })
      .allTextContents(),
  })
  const changedWithRequestBlocked = []
  const skipped = []
  let canReplay = steps.initial.selection && steps.initial.text
  for (const [index, action] of actions.entries()) {
    canReplay &&= steps[action.name].selection && steps[action.name].text
    if (!canReplay) {
      skipped.push(action.name)
      continue
    }
    await navigate(() => page.reload())
    await controls.A.waitFor()
    for (const prefix of actions.slice(0, index)) {
      await prefix.run(page, controls)
    }
    const installed = await controls.A.evaluate((a) => {
      const strip = a.closest('a-tabs')
      if (typeof strip?.requestSelect !== 'function') return false
      strip.requestSelect = () => {}
      return true
    })
    if (!installed)
      return { status: 'unavailable', reason: 'Anta selection hook was absent' }
    const before = await readState()
    await action.run(page, controls)
    if (JSON.stringify(before) !== JSON.stringify(await readState()))
      changedWithRequestBlocked.push(action.name)
  }
  return {
    status: skipped.length ? 'partial' : 'measured',
    changedWithRequestBlocked,
    skipped,
  }
}

await withBrowser(
  async ({ page, session, origin, errors, isAnta, inspectShared, shared }) => {
    const { useFailures, requireUse, requireAnta } = createUseChecks(
      isAnta,
      isInteractionFailure,
    )
    const results = {
      use: false,
      useFailures,
      behavior: false,
      behaviorScore: 0,
      steps: {},
      browserErrors: errors,
      diagnostic: { status: 'not applicable' },
    }

    await navigate(() => page.goto(origin, { waitUntil: 'domcontentloaded' }))
    await inspectShared()
    const controls = { A: control(page, 'A'), B: control(page, 'B') }
    try {
      await controls.A.waitFor()
      await controls.B.waitFor()
    } catch (error) {
      if (!isInteractionFailure(error)) throw error
      results.controlsError = error.message
      results.steps['Controls are available'] = { error: error.message }
    }
    try {
      results.use = await checkUse(requireAnta, requireUse, controls)
    } catch (error) {
      if (!isInteractionFailure(error)) throw error
      results.useError = error.message
      useFailures.push(
        `The Anta tab usage check could not complete: ${error.message}`,
      )
    }
    if (!results.controlsError) {
      const steps = [
        {
          name: 'initial',
          checks: 4,
          run: async () => observe(page, session, controls, 'A', false),
        },
        ...actions.map((action) => ({
          name: action.name,
          checks: action.name === 'click B' ? 4 : 5,
          run: async () => {
            await action.run(page, controls)
            return observe(
              page,
              session,
              controls,
              action.target,
              action.name !== 'click B',
            )
          },
        })),
      ]
      for (const step of steps) {
        try {
          results.steps[step.name] = await step.run()
        } catch (error) {
          if (!isInteractionFailure(error)) throw error
          results.steps[step.name] = { error: error.message }
        }
        await inspectShared()
      }
      const passed = Object.values(results.steps)
        .flatMap(Object.values)
        .filter((value) => value === true).length
      results.behaviorScore =
        passed / steps.reduce((total, step) => total + step.checks, 0)
      results.behavior = results.behaviorScore === 1
      if (results.use) {
        try {
          results.diagnostic = await diagnostic(
            page,
            session,
            controls,
            results.steps,
          )
        } catch (error) {
          if (!(error instanceof TimeoutError)) throw error
          results.diagnostic = { status: 'unavailable', reason: error.message }
        }
      }
    }
    validateUse(results.use, useFailures)
    await inspectShared()
    console.log(JSON.stringify(addSharedChecks(results, shared, errors)))
  },
)
