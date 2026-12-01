import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const menu = page.locator('a-menu').first()
  const action = page.getByRole('button', { name: 'Actions', exact: true })
  const result = page.locator('output[aria-label="Last action"]')
  await check('menu action works', async () => {
    await action.click()
    await menu.getByText('Export', { exact: true }).click()
    await page.waitForTimeout(150)
    return (await result.textContent()).trim() === 'Export requested'
  })
  await check('shortcut works with menu closed', async () => {
    await action.click()
    await menu.getByText('Preview', { exact: true }).click()
    await page.waitForTimeout(150)
    if ((await result.textContent()).trim() !== 'Preview opened') return false
    await page.keyboard.press('Alt+Shift+E')
    await page.waitForTimeout(100)
    return (await result.textContent()).trim() === 'Export requested'
  })
  return isAnta(menu, 'a-menu')
})
