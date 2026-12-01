import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const button = page.getByRole('button', { name: 'Show status' })
  await check('existing activity panel works', async () => {
    await page.getByRole('button', { name: 'Details' }).click()
    return page.getByText('No pending changes').isVisible()
  })
  await check('status appears in notification area', async () => {
    await button.click()
    await page.getByText('Data synced', { exact: true }).waitFor({ state: 'visible' })
    return true
  })
  return isAnta(button, 'a-button')
})
