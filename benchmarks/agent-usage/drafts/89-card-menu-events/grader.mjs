import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, reload, check, isAnta }) => {
  const section = page.getByRole('region', { name: 'Brief document' })
  const card = section.locator('a-card')
  const preview = page.getByLabel('Previews')
  const action = page.getByLabel('Last action')
  await check('card opens preview', async () => {
    await section.getByText('Brief', { exact: true }).click()
    await page.waitForFunction(() => document.querySelector('output[aria-label="Previews"]')?.textContent === '1')
    return true
  })
  await reload()
  await check('menu trigger does not open preview', async () => {
    await section.getByRole('button', { name: 'Actions' }).click()
    await page.getByRole('menuitem', { name: 'Pin' }).waitFor({ state: 'visible' })
    return await preview.textContent() === '0'
  })
  await check('menu item does not open preview', async () => {
    const before = await preview.textContent()
    await page.getByRole('menuitem', { name: 'Pin' }).click()
    await page.waitForFunction(() => document.querySelector('output[aria-label="Last action"]')?.textContent === 'Pin')
    return await preview.textContent() === before
  })
  await check('archive action works', async () => {
    await section.getByRole('button', { name: 'Actions' }).click()
    await page.getByRole('menuitem', { name: 'Archive' }).click()
    await page.waitForFunction(() => document.querySelector('output[aria-label="Last action"]')?.textContent === 'Archive')
    return true
  })
  return isAnta(section.locator('a-menu'), 'a-menu')
})
