import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const menu = page
    .locator('a-menu')
    .filter({ has: page.getByText('Canada', { exact: true }) })
  const trigger = menu.locator('xpath=preceding-sibling::*[1]')
  const use = await requireAnta(menu, 'a-menu', 'Anta menu for granular select')
  await check('selection updates country', async () => {
    await trigger.click()
    await page.getByText('Canada', { exact: true }).click()
    await page.waitForFunction(
      () => document.querySelector('output')?.textContent === 'ca',
    )
    return true
  })
  return use
})
