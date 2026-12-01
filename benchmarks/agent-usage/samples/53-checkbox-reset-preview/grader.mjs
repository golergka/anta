import { runGrader } from '../../runner/suite.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const checkbox = page.locator('a-checkbox')
  const status = page.getByRole('status')
  await check('starts enabled', async () => (await status.textContent()).trim() === 'Enabled')
  await check('toggle updates preview', async () => {
    await checkbox.click()
    await page.waitForTimeout(100)
    return (await status.textContent()).trim() === 'Disabled'
  })
  await check('reset restores the enabled state', async () => {
    await page.getByRole('button', { name: 'Reset' }).click()
    await page.waitForTimeout(100)
    return (await status.textContent()).trim() === 'Enabled' && await checkbox.evaluate(el => el.checked === true)
  })
  return isAnta(checkbox, 'a-checkbox')
})
