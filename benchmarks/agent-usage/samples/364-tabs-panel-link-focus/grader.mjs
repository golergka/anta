import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const tabs = page.locator('a-tabs').first()
  const use = await requireAnta(
    tabs,
    'a-tabs',
    'Anta tabs for tabs panel link focus',
  )
  const overview = page.getByRole('tab', { name: 'Overview', exact: true })
  const activity = page.getByRole('tab', { name: 'Activity', exact: true })
  const panels = page.getByRole('tabpanel').or(page.locator('a-tabpanel'))
  const visibleLinks = panels.getByRole('link').filter({ visible: true })
  const focused = (locator) =>
    locator.evaluate(
      (element) => element.getRootNode().activeElement === element,
    )

  const movesIntoPanel = async (tab) => {
    const selection = await tab.getAttribute('aria-selected')
    if (selection === 'false') return false
    await tab.focus()
    await page.keyboard.press('Tab')
    return (
      (await visibleLinks.count()) === 1 &&
      (await focused(visibleLinks.first()))
    )
  }

  await check('Tab from Overview reaches only the current panel link', () =>
    movesIntoPanel(overview),
  )
  await check(
    'Tab from Activity reaches only the current panel link',
    async () => {
      await activity.click()
      return await movesIntoPanel(activity)
    },
  )
  return use
})
