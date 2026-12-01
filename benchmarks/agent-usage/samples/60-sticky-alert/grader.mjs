import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const toaster = page.locator('a-toaster')
  await check('alert appears', async () => {
    await page.getByRole('button', { name: 'Show alert' }).click()
    return page.getByText('Connection lost', { exact: true }).isVisible()
  })
  await check('alert stays visible', async () => {
    await page.waitForTimeout(5600)
    return page.getByText('Connection lost', { exact: true }).isVisible()
  })
  await check('alert can be dismissed', async () => {
    const toast = page.locator('a-toast').filter({ hasText: 'Connection lost' })
    await toast.getByRole('button', { name: 'Dismiss' }).click()
    await toast.waitFor({ state: 'hidden' })
    return true
  })
  return isAnta(toaster, 'a-toaster')
})
