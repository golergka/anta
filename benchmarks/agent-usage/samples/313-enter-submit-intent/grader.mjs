import { runGrader } from '../../runner/suite.mjs'
import { labeledInput, isAntaInput } from '../../runner/input-field.mjs'

await runGrader(async ({ page, check, isAnta, note, reload }) => {
  const field = labeledInput(page, 'Title')
  const status = page.getByRole('status')
  await check('Enter uses default draft submitter', async () => {
    await field.fill('Release notes')
    await field.press('Enter')
    note('after Enter', await status.textContent())
    return status.getByText('Draft: Release notes', { exact: true }).isVisible()
  })
  await reload()
  await check('explicit publish remains publish', async () => {
    await field.fill('Final release')
    await page.getByRole('button', { name: 'Publish' }).click()
    return status.getByText('Published: Final release', { exact: true }).isVisible()
  })
  return isAntaInput(page, field, isAnta)
})
