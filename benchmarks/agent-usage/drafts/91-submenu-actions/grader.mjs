import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const menu = page.locator('a-menu').first()
  const status = page.getByLabel('Last action')
  async function choose(name) {
    await page.getByRole('button', { name: 'Actions' }).click()
    if (name !== 'Open') await page.getByRole('menuitem', { name: 'Export', exact: true }).click()
    await page.getByRole('menuitem', { name, exact: true }).click()
  }
  await check('open action works', async () => {
    await choose('Open')
    await page.waitForFunction(() => document.querySelector('output[aria-label="Last action"]')?.textContent === 'open')
    return true
  })
  await check('CSV action works', async () => {
    await choose('CSV')
    await page.waitForFunction(() => document.querySelector('output[aria-label="Last action"]')?.textContent === 'csv')
    return true
  })
  await check('JSON action works', async () => {
    await choose('JSON')
    await page.waitForFunction(() => document.querySelector('output[aria-label="Last action"]')?.textContent === 'json')
    return await status.textContent() === 'json'
  })
  return isAnta(menu, 'a-menu')
})
