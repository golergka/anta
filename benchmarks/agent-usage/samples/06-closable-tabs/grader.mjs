import { runGrader } from '../../runner/suite.mjs'
import { visibleText, buttonNamed, hasOne, waitForVisible } from '../../runner/locators.mjs'

async function inRegion(locator, region) {
  return await hasOne(locator) && locator.evaluate((element, selector) => Boolean(element.closest(selector)), region)
}

const tabNamed = (page, name) => page.getByRole('tab', { name, exact: true }).filter({ visible: true })

async function selectedTabs(session) {
  const { nodes } = await session.send('Accessibility.getFullAXTree')
  return nodes.filter(node => !node.ignored && node.role?.value === 'tab' &&
    node.properties?.some(property => property.name === 'selected' && property.value?.value === true)
  ).map(node => node.name?.value)
}

async function isSelected(session, expected) {
  const selected = await selectedTabs(session)
  return selected.length === 1 && selected[0] === expected
}

async function hasFocus(locator) {
  return await hasOne(locator) && locator.evaluate(element => {
    const active = element.getRootNode().activeElement
    return Boolean(active && (active === element || element.contains(active) ||
      active.ariaActiveDescendantElement === element ||
      (element.id && active.getAttribute('aria-activedescendant') === element.id)))
  })
}

async function tabTo(page, locator) {
  for (let attempt = 0; attempt < 12; attempt++) {
    if (await hasFocus(locator)) return true
    await page.keyboard.press('Tab')
  }
  return hasFocus(locator)
}

async function showsLabel(page, expected) {
  const other = expected === 'A' ? 'B' : 'A'
  const row = page.getByRole('tablist').filter({ has: tabNamed(page, expected) })
  const rowBox = await row.boundingBox()
  if (!rowBox) return false
  const below = async label => {
    const locators = await visibleText(page, label).all()
    const boxes = await Promise.all(locators.map(locator => locator.boundingBox()))
    return boxes.filter(box => box && box.y >= rowBox.y + rowBox.height - 2).length
  }
  return await below(expected) === 1 && await below(other) === 0
}

async function checkTabState({ check, page, session }, step, expected, focus, applicable = true) {
  await check(`${step}: selected ${expected}`, () => applicable && isSelected(session, expected))
  await check(`${step}: label below the tabs`, () => applicable && showsLabel(page, expected))
  if (focus) {
    await check(`${step}: focus on ${expected}`, () => applicable && hasFocus(tabNamed(page, expected)))
  }
}

async function clickTab(locator) {
  if (!await hasOne(locator)) return false
  try {
    await locator.click({ timeout: 1000 })
    return true
  } catch (error) {
    if (error.name !== 'TimeoutError') throw error
    return false
  }
}

async function closeWithKeyboard(page, control) {
  const reached = await tabTo(page, control)
  if (reached) await page.keyboard.press('Enter')
  return reached
}

async function closableTabs(context) {
  const { page, check, reload, session } = context
  const tabs = { A: tabNamed(page, 'A'), B: tabNamed(page, 'B') }
  const close = { A: buttonNamed(page, 'Close A'), B: buttonNamed(page, 'Close B') }
  const fresh = async () => {
    await reload()
    await waitForVisible(tabs.A)
  }
  await waitForVisible(tabs.A)
  await check('A and B have tab roles in one tablist', async () =>
    await hasOne(tabs.A) && await hasOne(tabs.B) &&
    hasOne(page.getByRole('tablist').filter({ has: tabs.A }).filter({ has: tabs.B })))
  await check('close buttons separate from tabs', async () =>
    await hasOne(close.A) && await hasOne(close.B) &&
    !await inRegion(close.A, '[role="tab"]') && !await inRegion(close.B, '[role="tab"]'))

  await checkTabState(context, 'initial', 'A', false)
  for (const name of ['B', 'A']) {
    const clicked = await clickTab(tabs[name])
    await checkTabState(context, `click ${name}`, name, false, clicked)
  }

  await fresh()
  const reachedA = await check('A reachable by Tab', () => tabTo(page, tabs.A))
  const canTestRight = reachedA && await isSelected(session, 'A')
  if (canTestRight) await page.keyboard.press('ArrowRight')
  await checkTabState(context, 'arrow right', 'B', true, canTestRight)

  let reachedB = await hasFocus(tabs.B)
  if (!reachedB || !await isSelected(session, 'B')) {
    await fresh()
    reachedB = await clickTab(tabs.B) && await tabTo(page, tabs.B)
  }
  const canTestLeft = reachedB && await isSelected(session, 'B')
  if (canTestLeft) await page.keyboard.press('ArrowLeft')
  await checkTabState(context, 'arrow left', 'A', true, canTestLeft)

  for (const removed of ['B', 'A']) {
    await fresh()
    const remaining = removed === 'A' ? 'B' : 'A'
    const step = `close ${removed} first`
    let activated = false
    await check(`${step}: close control reachable by Tab`, async () => {
      activated = await closeWithKeyboard(page, close[removed])
      return activated
    })
    const closed = await check(`${step}: closed tab and close control absent`, async () => activated &&
      await tabs[removed].count() === 0 && await close[removed].count() === 0)
    await checkTabState(context, step, remaining, true, closed)

    let finished = false
    await check(`${step}: final close control reachable by Tab`, async () => {
      finished = closed && await closeWithKeyboard(page, close[remaining])
      return finished
    })
    await check(`${step}: empty state after the last close`, async () => finished &&
      await page.getByRole('tab').count() === 0 &&
      await close.A.count() === 0 && await close.B.count() === 0 &&
      await hasOne(visibleText(page, 'No tabs')))
  }
  return null
}

await runGrader(closableTabs)
