import { runGrader } from '../../runner/suite.mjs'
import {
  attachedAndPainted,
  visibleText,
  waitForVisible,
} from '../../runner/locators.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const overview = page.getByRole('tab', { name: /^Overview$/i })
  const log = page.getByRole('tab', { name: /^Export log$/i })
  const exportButton = page.getByRole('button', {
    name: /^Export current report$/i,
  })
  const overviewReport = page
    .getByRole('heading', { name: /^Overview$/i })
    .or(visibleText(page, 'Overview report'))
  const logReport = page
    .getByRole('heading', { name: /^Export log$/i })
    .or(visibleText(page, 'Export log report'))
  const receipt = visibleText(
    page,
    /\b(?:Exported Export log|Export log view)\b/i,
  )
  const selected = (locator) =>
    locator.evaluate(
      (element) =>
        element.getAttribute('aria-selected') === 'true' ||
        element.matches(':state(selected),[selected]'),
    )

  await check(
    'Overview starts selected',
    async () =>
      (await attachedAndPainted(overviewReport)) && (await selected(overview)),
  )
  await check('Selecting Export log updates the report', async () => {
    await log.click()
    await waitForVisible(logReport)
    return (
      (await attachedAndPainted(logReport)) &&
      (await selected(log)) &&
      !(await attachedAndPainted(overviewReport))
    )
  })
  await check('Keyboard export records the current view', async () => {
    await exportButton.press('Enter')
    await waitForVisible(receipt)
    return attachedAndPainted(receipt)
  })
  return requireAnta(
    page.locator('a-tabs'),
    'a-tabs',
    'Anta tabs for controlled report tabs',
  )
})
