import { runGrader } from '../../runner/suite.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const section = page.locator('a-expander')
  const header = page.getByRole('button', { name: /Release notes/ })
  const status = page.locator('p, output, [role=status], [aria-live]').filter({ hasText: /\b(?:open|closed)\b/i }).first()
  await check('starts closed', async () => (await header.getAttribute('aria-expanded')) === 'false' && /\bclosed\b/i.test(await status.textContent() || ''))
  await check('external action opens section', async () => {
    await page.getByRole('button', { name: 'Open notes' }).click()
    return (await header.getAttribute('aria-expanded')) === 'true' && /\bopen\b/i.test(await status.textContent() || '')
  })
  await check('header closes section and updates status', async () => {
    await header.click()
    await page.waitForTimeout(100)
    return (await header.getAttribute('aria-expanded')) === 'false' && /\bclosed\b/i.test(await status.textContent() || '')
  })
  return isAnta(section, 'a-expander')
})
