import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const progress = page.getByRole('progressbar', { name: 'Upload' })
  await check('unknown total has no percentage', async () =>
    await progress.count() === 1 && await progress.getAttribute('aria-valuenow') === null)
  await check('known total shows completed count', async () => {
    await page.getByRole('button', { name: 'Receive total' }).click()
    return await progress.getAttribute('aria-valuenow') === '4' && await progress.getAttribute('aria-valuemax') === '10'
  })
  return isAnta(progress, 'a-progress')
})
