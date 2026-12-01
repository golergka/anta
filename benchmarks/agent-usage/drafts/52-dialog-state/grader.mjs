import { runGrader } from '../../runner/suite.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const dialog = page.locator('a-dialog')
  const body = page.getByText('Adjust your settings.')
  const status = page.locator('p, output, [role=status], [aria-live]').filter({ hasText: /\b(?:open|closed)\b/i }).first()
  await check('starts closed', async () => !(await body.isVisible()) && /\bclosed\b/i.test(await status.textContent() || ''))
  await check('button opens dialog', async () => {
    await page.getByRole('button', { name: 'Open settings' }).click()
    return await body.isVisible() && /\bopen\b/i.test(await status.textContent() || '')
  })
  await check('Escape closes dialog and updates status', async () => {
    await page.keyboard.press('Escape')
    await page.waitForTimeout(150)
    return !(await body.isVisible()) && /\bclosed\b/i.test(await status.textContent() || '')
  })
  return isAnta(dialog, 'a-dialog')
})
