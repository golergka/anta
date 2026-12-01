import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const toolbar = page.getByRole('region', { name: 'Toolbar' })
  await check('actions menu opens', async () => {
    await toolbar.getByRole('button', { name: 'Actions' }).click()
    return page.getByRole('menuitem', { name: 'Archive' }).isVisible()
  })
  await check('archive action updates display', async () => {
    await page.getByRole('menuitem', { name: 'Archive' }).click()
    return (await page.locator('output').textContent()) === 'Archive'
  })
  await check('duplicate action updates display', async () => {
    await toolbar.getByRole('button', { name: 'Actions' }).click()
    await page.getByRole('menuitem', { name: 'Duplicate' }).click()
    return (await page.locator('output').textContent()) === 'Duplicate'
  })
  return isAnta(toolbar.locator('a-menu'), 'a-menu')
})
