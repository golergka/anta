import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const expander = page.locator('a-expander').filter({ hasText: 'Reports' })
  const report = page.getByRole('button', { name: 'Download report' })
  await check('report starts closed', async () => !(await page.getByText('Report details').isVisible()))
  await check('download runs without opening report', async () => {
    await report.click()
    return (await page.locator('output').textContent()) === 'Downloads: 1' && !(await page.getByText('Report details').isVisible())
  })
  await check('report can open', async () => {
    await page.getByText('Reports', { exact: true }).click()
    return page.getByText('Report details').isVisible()
  })
  return isAnta(expander, 'a-expander')
})
