import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const search = page.getByRole('textbox', { name: 'Search contacts' })
  const ada = page.getByRole('checkbox', { name: 'Ada', exact: true })
  const ben = page.getByRole('checkbox', { name: 'Ben', exact: true })
  const cara = page.getByRole('checkbox', { name: 'Cara', exact: true })
  await waitForVisible(search)
  await check('Ada and Cara can be selected', async () => {
    await ada.check(); await cara.check()
    return await ada.isChecked() && await cara.isChecked()
  })
  await check('Selected-count summary shows two selections', async () => {
    const summaries = page.getByText(/(?:selected[^0-9]*2\b|\b2\b[^0-9]*selected)/i).filter({ visible: true })
    return await summaries.count() > 0
  })
  await check('Filtering hides nonmatching contacts', async () => {
    await search.fill('Ada')
    return await ada.isVisible() && !await ben.isVisible() && !await cara.isVisible()
  })
  await check('Selections survive filtering and clearing', async () => {
    await search.fill('')
    return await ada.isChecked() && await cara.isChecked()
  })
  return null
}
await runGrader(sample)
