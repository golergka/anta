import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const search = page.getByRole('textbox', { name: 'Search contacts' })
  const ada = page.getByRole('checkbox', { name: 'Ada' })
  const cara = page.getByRole('checkbox', { name: 'Cara' })
  await waitForVisible(search)
  await check('Ada and Cara can be selected', async () => {
    await ada.check()
    await cara.check()
    return await page
      .getByRole('status')
      .getByText('Selected: 2', { exact: true })
      .isVisible()
  })
  await check('Selections survive filtering and clearing', async () => {
    await search.fill('Ada')
    await search.fill('')
    return (
      (await page.getByRole('checkbox', { name: 'Ada' }).isChecked()) &&
      (await page.getByRole('checkbox', { name: 'Cara' }).isChecked())
    )
  })
  return null
}
await runGrader(sample)
