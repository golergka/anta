import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const toast = page.locator('a-toast').filter({ hasText: 'Connection lost' })
  const show = page.getByRole('button', { name: 'Show alert' })
  await check('alert appears', async () => {
    await show.click()
    return toast.isVisible()
  })
  const use = await isAnta(toast, 'a-toast')
  await check('alert can be dismissed', async () => {
    await toast.getByRole('button', { name: /dismiss|close/i }).click()
    await toast.waitFor({ state: 'hidden' })
    return true
  })
  await check('alert stays visible', async () => {
    await show.click()
    await page.waitForTimeout(5600)
    return toast.isVisible()
  })
  return use
})
