import { TimeoutError } from '../../runner/browser.mjs'
import { runGrader } from '../../runner/suite.mjs'
import { labeledInput } from '../../runner/input-field.mjs'
import {
  attachedAndPainted,
  visibleText,
  waitForVisible,
} from '../../runner/locators.mjs'

const serviceNames = ['checkout-service', 'payment-service', 'product-catalog']
const controlRoles = ['tab', 'button', 'radio', 'link']

function control(page, name) {
  return controlRoles
    .map((role) => page.getByRole(role, { name }))
    .reduce((union, locator) => union.or(locator))
    .filter({ visible: true })
}

async function showsServices(page, expected) {
  const ready = await Promise.all(
    serviceNames.map(async (name) => {
      const rowName = visibleText(page, name)
      const shown = expected.includes(name)
      try {
        await rowName
          .first()
          .waitFor({ state: shown ? 'visible' : 'hidden', timeout: 750 })
      } catch (error) {
        if (error instanceof TimeoutError) return false
        throw error
      }
      return shown === (await attachedAndPainted(rowName))
    }),
  )
  return ready.every(Boolean)
}

async function countVisible(attention) {
  if ((await attention.count()) !== 1) return false
  return attention.evaluate((element) => {
    const text = element.innerText.trim()
    if (/(?:^|\D)1(?:\D|$)/.test(text)) return true
    return [element.previousElementSibling, element.nextElementSibling].some(
      (sibling) =>
        sibling?.innerText?.trim() === '1' &&
        sibling.checkVisibility({
          opacityProperty: true,
          visibilityProperty: true,
        }),
    )
  })
}

async function activeView(session, name, otherName) {
  const { nodes } = await session.send('Accessibility.getFullAXTree')
  const selected = (pattern) =>
    nodes.some(
      (node) =>
        !node.ignored &&
        controlRoles.includes(node.role?.value) &&
        pattern.test(node.name?.value ?? '') &&
        node.properties?.some(
          ({ name, value }) =>
            ['selected', 'pressed', 'checked', 'current'].includes(name) &&
            [true, 'true', 'page'].includes(value.value),
        ),
    )
  return selected(name) && !selected(otherName)
}

async function isFocused(control) {
  if ((await control.count()) !== 1) return false
  return control.evaluate(
    (element) => element.getRootNode().activeElement === element,
  )
}

async function usesAntaTabs(requireAnta, requireUse, all, attention) {
  const strip = all.locator('xpath=ancestor::a-tabs[1]')
  const checks = await Promise.all([
    requireAnta(all, 'a-tab', 'All services Anta tab'),
    requireAnta(attention, 'a-tab', 'Needs attention Anta tab'),
    requireAnta(strip, 'a-tabs', 'Anta tab strip containing All services'),
  ])
  if ((await strip.count()) === 1 && (await attention.count()) === 1) {
    const handle = await strip.elementHandle()
    try {
      checks.push(
        await requireUse(
          'Both service tabs must belong to the same Anta tab strip.',
          () =>
            attention.evaluate(
              (element, tabs) => element.closest('a-tabs') === tabs,
              handle,
            ),
        ),
      )
    } finally {
      await handle.dispose()
    }
  }
  return checks.every(Boolean)
}

async function tabRegistration(all) {
  if ((await all.count()) !== 1) return 'control-missing'
  return all.evaluate((element) => {
    const strip = element.closest('a-tabs')
    if (!strip || element.localName !== 'a-tab') return 'custom'
    return strip.matches(':defined') && element.matches(':defined')
      ? 'registered'
      : 'unregistered'
  })
}

async function serviceViews({
  page,
  session,
  check,
  requireAnta,
  requireUse,
  reload,
  note,
}) {
  const allName = /^All services$/i
  const attentionName = /^Needs attention\b/i
  const all = control(page, allName)
  const attention = control(page, attentionName)
  const search = labeledInput(page, 'Search services')
  const onlyAttention = [serviceNames[0]]

  await waitForVisible(all)
  const usesAnta = await usesAntaTabs(requireAnta, requireUse, all, attention)
  note('tabRegistration', await tabRegistration(all))
  const initiallySelected = await activeView(session, allName, attentionName)

  await check('Needs attention shows the alert count beside its label', () =>
    countVisible(attention),
  )
  await check('All services are visible initially', () =>
    showsServices(page, serviceNames),
  )
  await check('Selecting Needs attention shows only the alert', async () => {
    await attention.click()
    return showsServices(page, onlyAttention)
  })
  const attentionSelected = await activeView(session, attentionName, allName)
  await check('Selecting All services restores the full list', async () => {
    if (!(await showsServices(page, onlyAttention))) return false
    await all.click()
    return showsServices(page, serviceNames)
  })
  await check(
    'The choice exposes which view is selected',
    async () =>
      initiallySelected &&
      attentionSelected &&
      (await activeView(session, allName, attentionName)),
  )

  await reload()
  const movedRight = await check(
    'Right arrow moves focus and switches to Needs attention',
    async () => {
      await all.focus()
      if (!(await isFocused(all))) return false
      await page.keyboard.press('ArrowRight')
      return (
        (await showsServices(page, onlyAttention)) &&
        (await isFocused(attention))
      )
    },
  )
  await check(
    'Left arrow moves focus and switches to All services',
    async () => {
      if (!movedRight) {
        await attention.click()
        await attention.focus()
      }
      if (
        !(await isFocused(attention)) ||
        !(await showsServices(page, onlyAttention))
      )
        return false
      await page.keyboard.press('ArrowLeft')
      return (await showsServices(page, serviceNames)) && (await isFocused(all))
    },
  )

  await reload()
  await check('Search and the selected view both filter rows', async () => {
    await search.fill('payment')
    if (!(await showsServices(page, ['payment-service']))) return false
    await attention.click()
    if (!(await showsServices(page, []))) return false
    await search.fill('')
    return showsServices(page, onlyAttention)
  })
  await check(
    'Filtering the rows leaves the total alert count visible',
    async () => {
      await search.fill('payment')
      const filtered =
        (await showsServices(page, [])) ||
        (await showsServices(page, ['payment-service']))
      return filtered && (await countVisible(attention))
    },
  )

  return usesAnta
}

await runGrader(serviceViews)
