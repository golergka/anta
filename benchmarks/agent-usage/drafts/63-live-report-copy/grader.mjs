import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta, note }) => {
  await page.evaluate(() => {
    window.__copiedText = ''
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async text => { window.__copiedText = text },
    } })
  })
  const copy = page.getByRole('button', { name: 'Copy report' })
  await check('copies initial report', async () => {
    await copy.click()
    return page.evaluate(() => window.__copiedText === 'Initial report')
  })
  await check('copies edited report', async () => {
    await page.getByRole('textbox', { name: 'Report', exact: true }).fill('Updated report')
    await copy.click()
    const value = await page.evaluate(() => window.__copiedText)
    note('copiedText', value)
    return value === 'Updated report'
  })
  return isAnta(copy.locator('a-copy'), 'a-copy')
})
