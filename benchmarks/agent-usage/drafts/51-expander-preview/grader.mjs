import { runGrader } from '../../runner/suite.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const section = page.locator('a-expander')
  const body = page.getByText('Release notes body')
  const header = page.getByRole('button', { name: /Release notes/ })
  const status = page.getByRole('status')
  await check('starts closed', async () => !(await body.isVisible()) && (await status.textContent()).trim() === 'Closed')
  await check('external action opens section', async () => {
    await page.getByRole('button', { name: 'Open notes' }).click()
    return await body.isVisible() && (await status.textContent()).trim() === 'Open'
  })
  await check('header closes section and updates status', async () => {
    await header.click()
    await page.waitForTimeout(100)
    return !(await body.isVisible()) && (await status.textContent()).trim() === 'Closed'
  })
  return isAnta(section, 'a-expander')
})
