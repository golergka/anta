import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted } from '../../runner/locators.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const menu = page.locator('a-menu')
  const use = await isAnta(menu, 'a-menu')
  const trigger = page.getByRole('button', { name: 'Actions', exact: true })
  const rename = page.getByRole('menuitem', { name: 'Rename', exact: true })
  const details = page.getByText('Project details', { exact: true })
  const status = page.getByRole('status')
  const opened = await check('Actions opens the menu', async () => {
    await trigger.click()
    return await attachedAndPainted(rename)
  })
  await check('Outside click dismisses the menu without an action', async () => {
    if (!opened) return false
    await details.click()
    await rename.waitFor({ state: 'hidden', timeout: 2000 })
    return (await status.textContent()).trim() === ''
  })
  return use
})
