import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const menu = page.locator('a-menu')
  const option = page.getByRole('menuitemcheckbox', { name: 'Show archived' })
  const status = page.getByLabel('Archive status')
  await check('option starts unchecked', async () => {
    await page.getByRole('button', { name: 'View' }).click()
    return await option.getAttribute('aria-checked') === 'false'
  })
  await check('toggle keeps menu open', async () => {
    await option.click()
    await page.waitForFunction(() => document.querySelector('output[aria-label="Archive status"]')?.textContent === 'Shown')
    return await option.isVisible() && await option.getAttribute('aria-checked') === 'true' && await status.textContent() === 'Shown'
  })
  await check('option toggles back without reopening', async () => {
    await option.click()
    await page.waitForFunction(() => document.querySelector('output[aria-label="Archive status"]')?.textContent === 'Hidden')
    return await option.isVisible() && await option.getAttribute('aria-checked') === 'false' && await status.textContent() === 'Hidden'
  })
  return isAnta(menu, 'a-menu')
})
