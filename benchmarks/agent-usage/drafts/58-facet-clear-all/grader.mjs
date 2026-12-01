import { runGrader } from '../../runner/suite.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const summary = page.locator('output')
  const read = async () => JSON.parse(await summary.textContent())
  await check('starts with both filters', async () => {
    const value = await read()
    return value.status === 'open' && value.owner === 'alice'
  })
  await check('Clear all removes both filters', async () => {
    await page.getByRole('button', { name: /Filter/ }).click()
    await page.getByText('Clear all', { exact: true }).click()
    await page.waitForTimeout(100)
    return Object.keys(await read()).length === 0
  })
  await check('a new status can be selected', async () => {
    const status = page.getByText('Status', { exact: true })
    if (!(await status.isVisible())) await page.getByRole('button', { name: /Filter/ }).click()
    await status.click()
    await page.getByText('Closed', { exact: true }).last().click()
    await page.waitForTimeout(100)
    return (await read()).status === 'closed'
  })
  return isAnta(page.locator('a-menu').first(), 'a-menu')
})
