import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const section = page.getByRole('region', { name: 'Upload' })
  const progress = section.getByRole('progressbar')
  const host = page.locator('a-progress').and(progress).or(page.locator('a-progress').filter({ has: progress }))
  await check('preparation has unknown progress', async () => await progress.getAttribute('aria-valuenow') === null)
  await check('starting shows zero percent', async () => {
    await page.getByRole('button', { name: 'Start upload' }).click()
    return await progress.getAttribute('aria-valuenow') === '0'
  })
  await check('advance shows fifty percent', async () => {
    await page.getByRole('button', { name: 'Advance upload' }).click()
    return await progress.getAttribute('aria-valuenow') === '50'
  })
  return isAnta(host, 'a-progress')
})
