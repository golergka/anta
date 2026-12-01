import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const menu = page.locator('a-menu')
  const toggle = page.getByRole('menuitemcheckbox', { name: 'Compact mode' })
  const status = page.locator('output')
  await check('starts off', async () => (await status.textContent()) === 'Off')
  await check('opens with an unchecked toggle', async () => {
    await page.getByRole('button', { name: 'Display' }).click()
    return await toggle.isVisible() && (await toggle.getAttribute('aria-checked')) === 'false'
  })
  await check('turning on keeps menu open', async () => {
    await toggle.click()
    await page.waitForTimeout(100)
    return (await status.textContent()) === 'On' && await toggle.isVisible() && (await toggle.getAttribute('aria-checked')) === 'true'
  })
  await check('turning off keeps menu open', async () => {
    await toggle.click()
    await page.waitForTimeout(100)
    return (await status.textContent()) === 'Off' && await toggle.isVisible() && (await toggle.getAttribute('aria-checked')) === 'false'
  })
  return isAnta(menu, 'a-menu')
})
