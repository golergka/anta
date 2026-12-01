import { runGrader } from '../../runner/suite.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const section = page.locator('a-expander')
  const header = page.getByRole('button', { name: /Release notes/ })
  const status = page.getByRole('status')
  await check('starts closed', async () => (await header.getAttribute('aria-expanded')) === 'false' && (await status.textContent()).trim() === 'Closed')
  await check('external action opens section', async () => {
    await page.getByRole('button', { name: 'Open notes' }).click()
    return (await header.getAttribute('aria-expanded')) === 'true' && (await status.textContent()).trim() === 'Open'
  })
  await check('header closes section and updates status', async () => {
    await header.click()
    await page.waitForTimeout(100)
    return (await header.getAttribute('aria-expanded')) === 'false' && (await status.textContent()).trim() === 'Closed'
  })
  return isAnta(section, 'a-expander')
})
