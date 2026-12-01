import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const progress = page.getByRole('progressbar')
  await check('shows file and initial percentage', async () =>
    await progress.getByText('report.pdf', { exact: true }).isVisible() &&
    await progress.getByText('25%', { exact: true }).isVisible() &&
    await progress.getAttribute('aria-valuenow') === '25')
  await check('shows updated percentage after advancing', async () => {
    await page.getByRole('button', { name: 'Advance upload' }).click()
    return await progress.getByText('report.pdf', { exact: true }).isVisible() &&
      await progress.getByText('50%', { exact: true }).isVisible() &&
      await progress.getAttribute('aria-valuenow') === '50'
  })
  return isAnta(progress, 'a-progress')
})
