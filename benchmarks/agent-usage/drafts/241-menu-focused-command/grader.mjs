import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted } from '../../runner/locators.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const menu = page.locator('a-menu')
  const use = await isAnta(menu, 'a-menu')
  const trigger = page.getByRole('button', { name: 'Actions', exact: true })
  const exportItem = page.getByRole('menuitem', { name: 'Export report', exact: true })
  const status = page.getByRole('status')
  await check('ArrowDown focuses Export without running it', async () => { await trigger.focus(); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowDown'); return await attachedAndPainted(exportItem) && (await status.textContent()).trim() === '' })
  await check('Enter runs Export and closes the menu', async () => { await page.keyboard.press('Enter'); await page.getByRole('menu').waitFor({ state: 'hidden', timeout: 1500 }); return (await status.textContent()).trim() === 'Report exported' })
  return use
})
