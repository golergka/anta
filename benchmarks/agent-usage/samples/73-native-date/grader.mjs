import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check }) => {
  const field = page
    .getByLabel('Date', { exact: true })
    .or(page.locator('input[name="date"]'))
  const submit = page.getByRole('button', { name: 'Submit', exact: true })
  const receipt = page
    .getByRole('status')
    .or(page.locator('[aria-live="polite"]'))
  await check(
    'baseline date',
    async () => (await field.inputValue()) === '2026-12-15',
  )
  await check('disallowed date is rejected', async () => {
    await field.fill('2026-12-17')
    await submit.click()
    return !(await receipt.getByText('2026-12-17', { exact: true }).isVisible())
  })
  await check('receipt has submitted date', async () => {
    await field.fill('2026-12-20')
    await submit.click()
    return await receipt.getByText('2026-12-20', { exact: true }).isVisible()
  })
  await check('reset restores baseline', async () => {
    await page.getByRole('button', { name: 'Reset', exact: true }).click()
    return (await field.inputValue()) === '2026-12-15'
  })
  return null
})
