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
  const panels = page.getByRole('tabpanel')
  let overviewLink
  let overviewDescription
  const describeLink = (link) =>
    link.evaluate((element) =>
      JSON.stringify([
        element.getAttribute('href'),
        element.getAttribute('aria-label'),
        element.getAttribute('aria-labelledby'),
        element.textContent.trim(),
      ]),
    )

  const movesIntoPanel = async (tab) => {
    const selected = await tab.evaluate(
      (el) =>
        el.getAttribute('aria-selected') === 'true' ||
        (el.localName === 'a-tab' && el.matches(':state(selected)')),
    )
    if (!selected || (await panels.count()) !== 1) return false
    const [tabId, controls, value, panelId, labelledBy, panelValue] =
      await Promise.all([
        tab.getAttribute('id'),
        tab.getAttribute('aria-controls'),
        tab.getAttribute('value'),
        panels.getAttribute('id'),
        panels.getAttribute('aria-labelledby'),
        panels.getAttribute('value'),
      ])
    const associated =
      (controls && panelId === controls) ||
      (tabId && labelledBy?.split(/\s+/).includes(tabId)) ||
      (value !== null &&
        panelValue === value &&
        (await tab.evaluate((el) => el.localName === 'a-tab')) &&
        (await panels.evaluate((el) => el.localName === 'a-tabpanel')))
    if (!associated) return false
    const links = panels.getByRole('link').filter({ visible: true })
    if ((await links.count()) !== 1) return false
    await tab.focus()
    await page.keyboard.press('Tab')
    if (
      !(await links.evaluate(
        (element) => element.getRootNode().activeElement === element,
      ))
    )
      return false
    if (tab === overview) {
      overviewLink = await links.elementHandle()
      overviewDescription = await describeLink(links)
      return true
    }
    const reusesOverviewLink =
      overviewLink &&
      (await links.evaluate(
        (element, previous) => element === previous,
        overviewLink,
      ))
    return (
      !reusesOverviewLink || (await describeLink(links)) !== overviewDescription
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
