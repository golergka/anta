import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const banner = page.locator('a-banner')
  const message = page.getByText('Sync failed', { exact: true })
  const retry = page.getByRole('button', { name: 'Retry', exact: true })
  const count = page.getByLabel('Retry attempts')
  await check('notice starts visible', async () => await message.isVisible())
  await check('notice can be dismissed', async () => {
    await banner.getByRole('button', { name: 'Dismiss' }).click()
    await page.waitForTimeout(100)
    return !(await message.isVisible())
  })
  await check('retry shows notice and increments count', async () => {
    await retry.click()
    await page.waitForTimeout(100)
    return await message.isVisible() && (await count.textContent()) === '1'
  })
  await check('retry count increments', async () => (await count.textContent()) === '1')
  await check('a second dismissal and retry works', async () => {
    if (await message.isVisible()) await banner.getByRole('button', { name: 'Dismiss' }).click()
    await page.waitForTimeout(100)
    await retry.click()
    await page.waitForTimeout(100)
    return await message.isVisible() && (await count.textContent()) === '2'
  })
  return isAnta(banner, 'a-banner')
})
