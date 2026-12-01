import { runGrader } from '../../runner/suite.mjs'
await runGrader(async ({ page, check, isAnta, note }) => {
  const input = page.locator('a-input').first()
  const menu = page.locator('a-menu').first()
  const production = page.getByText('Production', { exact: true })
  await check('Help sits beside the picker field', async () => {
    const field = await input.evaluate(el => { const rect = el.getAnchorRect(); return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom } })
    const help = await page.getByRole('button', { name: 'Help', exact: true }).boundingBox()
    return Boolean(help) && (help.x >= field.right - 3 || help.x + help.width <= field.left + 3) && help.y < field.bottom && help.y + help.height > field.top
  })
  await check('Help works without opening options', async () => {
    await page.getByRole('button', { name: 'Help', exact: true }).click()
    await page.waitForTimeout(650)
    const helpVisible = await page.getByText('Choose where to deploy', { exact: true }).isVisible()
    const optionsOpen = await production.isVisible()
    note('helpAction', { helpVisible, optionsOpen })
    return helpVisible && !optionsOpen
  })
  await check('picker opens its options', async () => {
    if (await production.isVisible()) await page.keyboard.press('Escape')
    await input.click()
    return await production.isVisible()
  })
  await check('menu aligns to the picker field', async () => {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    const fieldRight = await input.evaluate(el => el.getAnchorRect().right)
    const menuRight = await menu.evaluate(el => el.surface.getBoundingClientRect().right)
    return Math.abs(fieldRight - menuRight) <= 3
  })
  await check('selection still works', async () => {
    await production.click()
    await page.waitForTimeout(100)
    return (await page.locator('output').textContent()).trim() === 'Production'
  })
  return isAnta(menu, 'a-menu')
})
