import { runGrader } from '../../runner/suite.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const checkbox = page.locator('a-checkbox')
  const status = page.locator('p, output, [role=status], [aria-live]').filter({ hasText: /\b(?:enabled|disabled)\b/i }).first()
  await check('starts enabled', async () => /\benabled\b/i.test(await status.textContent() || ''))
  await check('toggle updates preview', async () => {
    await checkbox.click()
    await page.waitForTimeout(100)
    return /\bdisabled\b/i.test(await status.textContent() || '')
  })
  await check('reset restores the enabled state', async () => {
    await page.getByRole('button', { name: 'Reset' }).click()
    await page.waitForTimeout(100)
    return /\benabled\b/i.test(await status.textContent() || '') && await checkbox.evaluate(el => el.checked === true)
  })
  return isAnta(checkbox, 'a-checkbox')
})
