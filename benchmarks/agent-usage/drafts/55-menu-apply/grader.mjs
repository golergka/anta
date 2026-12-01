import { runGrader } from '../../runner/suite.mjs'
import { labeledInput } from '../../runner/input-field.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const menu = page.locator('a-menu').first()
  const field = labeledInput(page, /^Keyword$/i)
  const summary = page.locator('output')
  const trigger = page.getByRole('button', { name: 'Filters', exact: true })
  const recent = menu.getByText('Recent', { exact: true })
  await check('opens the menu with existing presets', async () => {
    await trigger.click()
    await recent.waitFor({ state: 'visible' })
    return await recent.isVisible()
  })
  await check('Apply updates the summary', async () => {
    await field.fill('canyon')
    await page.waitForTimeout(100)
    await page.getByRole('button', { name: 'Apply', exact: true }).click()
    await page.waitForTimeout(100)
    return (await summary.textContent()).trim() === 'Keyword: canyon'
  })
  await check('Apply dismisses the menu', async () => !(await field.isVisible()))
  await check('existing preset still applies and closes', async () => {
    if (!(await recent.isVisible())) await trigger.click()
    await recent.click()
    await page.waitForTimeout(100)
    return (await summary.textContent()).trim() === 'Recent' && !(await recent.isVisible())
  })
  return isAnta(menu, 'a-menu')
})
