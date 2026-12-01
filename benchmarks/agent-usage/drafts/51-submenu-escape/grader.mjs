import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'

const isFocused = async control => await control.count() === 1 && await control.evaluate(async element => {
  await new Promise(requestAnimationFrame)
  return element.getRootNode().activeElement === element
})

await runGrader(async ({ page, check, reload }) => {
  const action = page.getByRole('button', { name: /Project actions/i }).filter({ visible: true }).first()
  const item = name => page.getByRole('menuitem', { name: new RegExp(`\\b${name}\\b`, 'i') })
  const move = item('Move to')
  const alpha = item('Alpha')

  async function openSubmenu() {
    await action.press('Enter')
    await move.waitFor()
    await move.press('Enter')
    await alpha.waitFor()
  }

  await waitForVisible(action)
  await check('Enter opens both menus and focuses Alpha', async () => {
    await openSubmenu()
    return await item('Beta').isVisible() && await isFocused(alpha)
  })
  await check('First Escape closes only the submenu and restores focus to Move to', async () => {
    await page.keyboard.press('Escape')
    await alpha.waitFor({ state: 'hidden' })
    return await move.isVisible() && await isFocused(move)
  })
  await check('Second Escape closes the actions menu and restores its trigger focus', async () => {
    if (!await move.isVisible()) return false
    await page.keyboard.press('Escape')
    await move.waitFor({ state: 'hidden' })
    return isFocused(action)
  })
  for (const folder of ['Alpha', 'Beta']) {
    await reload()
    await check(`Choosing ${folder} updates the destination and closes both menus`, async () => {
      await openSubmenu()
      await item(folder).click()
      await move.waitFor({ state: 'hidden' })
      const destination = new RegExp(`^Destination[^\\p{L}\\p{N}]*${folder}$`, 'iu')
      return !await alpha.isVisible() && await page.getByText(destination).isVisible()
    })
  }
  return null
})
