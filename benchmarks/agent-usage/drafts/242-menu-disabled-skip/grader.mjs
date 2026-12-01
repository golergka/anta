import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted } from '../../runner/locators.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const menu = page.locator('a-menu')
  const use = await isAnta(menu, 'a-menu')
  const trigger = page.getByRole('button', { name: 'Actions', exact: true })
  const deleteItem = page.getByRole('menuitem', { name: 'Delete', exact: true })
  const status = page.getByRole('status')
  await check('One ArrowDown skips disabled Export to Delete', async () => { await trigger.focus(); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowDown'); return await attachedAndPainted(deleteItem) })
  await check('Enter activates Delete', async () => { await page.keyboard.press('Enter'); await page.getByRole('menu').waitFor({ state: 'hidden', timeout: 1500 }); return (await status.textContent()).trim() === 'Project deleted' })
  return use
})
