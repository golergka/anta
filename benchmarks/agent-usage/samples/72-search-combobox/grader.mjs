import { runGrader } from '../../runner/suite.mjs'
async function sample({ page, check }) {
  const field = page.getByRole('combobox', { name: 'Project' })
  await field.fill('Mo')
  await check(
    'draft does not change committed project',
    async () =>
      await page.getByText('Selected: Website', { exact: true }).isVisible(),
  )
  await page.keyboard.press('Escape')
  await check(
    'Escape preserves commit',
    async () =>
      await page.getByText('Selected: Website', { exact: true }).isVisible(),
  )
  await field.fill('Mobile')
  await page.keyboard.press('Enter')
  await check(
    'Enter commits project',
    async () =>
      await page.getByText('Selected: Mobile app', { exact: true }).isVisible(),
  )
  return null
}
await runGrader(sample)
