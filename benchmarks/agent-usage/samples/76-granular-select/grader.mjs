import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const menu = page.locator('a-menu').filter({ has: page.getByText('Canada', { exact: true }) })
  const trigger = page.locator('a-input').filter({ has: page.getByText('Country', { exact: true }) })
  const use = await isAnta(menu, 'a-menu')
  await check('selection updates country', async () => {
    await trigger.click()
    await page.getByText('Canada', { exact: true }).click()
    await page.waitForFunction(() => document.querySelector('output')?.textContent === 'ca')
    return true
  })
  return use
})
