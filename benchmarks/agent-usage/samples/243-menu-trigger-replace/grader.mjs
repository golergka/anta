import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted, visibleText } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, requireAnta, requireSource, note }) => {
  const menu = page.locator('a-menu')
  const use = await requireAnta(menu, 'a-menu', 'Anta menu for menu trigger replace')
  const oldTrigger = page.getByRole('button', { name: /^More$/i })
  const newTrigger = page.getByRole('button', { name: /^Rename options$/i })
  const rename = page.getByRole('menuitem', { name: /^Rename$/i })
  const archive = page.getByRole('menuitem', { name: /^Archive$/i })
  const menuHandle = await menu.elementHandle().catch(() => null)
  const oldHandle = await oldTrigger.elementHandle().catch(() => null)

  const renamed = await check('Rename reveals the replacement trigger and status', async () => {
    await oldTrigger.press('Enter')
    await rename.click()
    await rename.waitFor({ state: 'hidden' })
    return await attachedAndPainted(newTrigger) && await attachedAndPainted(visibleText(page, 'Renamed'))
  })
  const replaced = renamed && await oldHandle?.evaluate(element => !element.isConnected)
  const sameMenu = menuHandle && await menu.evaluate((element, original) => element === original, menuHandle)
  await requireSource('The original More trigger was not replaced.', () => !!replaced)
  await requireSource('The original Anta menu did not remain mounted.', () => !!sameMenu)
  await check('The replacement trigger opens the menu and Archive works', async () => {
    if (!renamed) return false
    await newTrigger.press('Enter')
    await archive.click()
    return attachedAndPainted(visibleText(page, 'Archived'))
  })
  await Promise.all([menuHandle?.dispose(), oldHandle?.dispose()])
  return use
})
