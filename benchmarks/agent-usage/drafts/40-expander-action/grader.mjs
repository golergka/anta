import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const expander = page.locator('a-expander').filter({ hasText: 'Reports' })
  const report = page.getByRole('button', { name: 'Download report', exact: true })
  const summary = expander.locator('button[part="summary"]')
  await check('header has its own name', async () => await page.getByRole('button', { name: 'Reports', exact: true }).count() === 1)
  await check('download runs without opening report', async () => {
    await report.click()
    await page.waitForTimeout(100)
    return (await page.locator('output').textContent()) === 'Downloads: 1' && (await summary.getAttribute('aria-expanded')) === 'false'
  })
  await check('report can open', async () => {
    await summary.click()
    return (await summary.getAttribute('aria-expanded')) === 'true'
  })
  return isAnta(expander, 'a-expander')
})
