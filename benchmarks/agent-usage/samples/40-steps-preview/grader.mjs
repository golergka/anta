import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const steps = page.locator('a-tabs')
  const preview = page.locator('output')
  await check('starts at details', async () => (await preview.textContent()) === 'details')
  await check('review updates preview', async () => {
    await page.getByRole('tab', { name: 'Review' }).click()
    await page.waitForTimeout(100)
    return (await preview.textContent()) === 'review'
  })
  await check('finish updates preview', async () => {
    await page.getByRole('tab', { name: 'Finish' }).click()
    await page.waitForTimeout(100)
    return (await preview.textContent()) === 'finish'
  })
  return isAnta(steps, 'a-tabs')
})
