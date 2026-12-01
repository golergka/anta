import { runGrader } from '../../runner/suite.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const dialog = page.locator('a-dialog')
  const body = page.getByText('Adjust your settings.')
  const status = page.getByRole('status')
  await check('starts closed', async () => !(await body.isVisible()) && (await status.textContent()).trim() === 'Closed')
  await check('button opens dialog', async () => {
    await page.getByRole('button', { name: 'Open settings' }).click()
    return await body.isVisible() && (await status.textContent()).trim() === 'Open'
  })
  await check('Escape closes dialog and updates status', async () => {
    await page.keyboard.press('Escape')
    await page.waitForTimeout(150)
    return !(await body.isVisible()) && (await status.textContent()).trim() === 'Closed'
  })
  return isAnta(dialog, 'a-dialog')
})
