import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const use = await requireAnta(
    page.locator('a-menu'),
    'a-menu',
    'Anta menu for menu disabled skip',
  )
  const trigger = page.getByRole('button', { name: /^Actions$/i })
  const exportItem = page.getByRole('menuitem', { name: /^Export$/i })
  const deleteItem = page.getByRole('menuitem', { name: /^Delete$/i })
  const status = page
    .locator('[role="status"], output, [aria-live]')
    .filter({ visible: true })
    .first()
  await check('One ArrowDown skips disabled Export to Delete', async () => {
    await trigger.press('Enter')
    await page.keyboard.press('ArrowDown')
    if (!(await exportItem.isDisabled())) return false
    return deleteItem.evaluate((element) => {
      let active = element.ownerDocument.activeElement
      while (active) {
        if (active === element || element.contains(active)) return true
        active = active.shadowRoot?.activeElement
      }
      return false
    })
  })
  await check('Enter activates Delete', async () => {
    await page.keyboard.press('Enter')
    await page.getByRole('menu').waitFor({ state: 'hidden', timeout: 1500 })
    return /\bProject deleted\b/i.test(await status.innerText())
  })
  return use
})
