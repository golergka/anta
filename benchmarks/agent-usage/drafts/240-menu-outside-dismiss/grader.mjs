import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted } from '../../runner/locators.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const menu = page.locator('a-menu')
  const use = await isAnta(menu, 'a-menu')
  const trigger = page.getByRole('button', { name: 'Actions', exact: true })
  const details = page.getByText('Project details', { exact: true })
  const status = page.getByRole('status')
  await check('Outside click dismisses the menu without an action', async () => {
    await trigger.click()
    if (!await attachedAndPainted(page.getByRole('menu'))) return false
    await details.click()
    await page.getByRole('menu').waitFor({ state: 'hidden', timeout: 1500 })
    return (await status.textContent()).trim() === ''
  })
  return use
})
