import { runGrader } from '../../runner/suite.mjs'
import { labeledInput, isAntaInput } from '../../runner/input-field.mjs'
await runGrader(async ({ page, check, isAnta, note }) => {
  const field = labeledInput(page, 'Title')
  await field.fill('Release notes')
  await field.press('Enter')
  await check('Enter uses default draft submitter', async () => {
    note('after Enter', await page.getByRole('status').textContent())
    return await page
      .getByRole('status')
      .getByText('Draft: Release notes', { exact: true })
      .isVisible()
  })
  await field.fill('Final release')
  await page.getByRole('button', { name: 'Publish' }).click()
  await check(
    'explicit publish remains publish',
    async () =>
      await page
        .getByRole('status')
        .getByText('Published: Final release', { exact: true })
        .isVisible(),
  )
  return isAntaInput(page, field, isAnta)
})
