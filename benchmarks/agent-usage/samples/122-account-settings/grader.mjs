import { runGrader } from '../../runner/suite.mjs'
import { selectionField } from '../../runner/select-field.mjs'

await runGrader(async ({ page, check }) => {
  const account = selectionField(page, 'Account')
  const theme = selectionField(page, 'Theme')
  const email = page.getByRole('checkbox', { name: 'Email notifications', exact: true })
  await check('Alice settings can change', async () => {
    if (!await account.shows('Alice')) return false
    await theme.choose('Dark')
    await email.uncheck()
    return await theme.shows('Dark') && !await email.isChecked()
  })
  await check('both accounts keep separate settings', async () => {
    await account.choose('Bob')
    await theme.choose('Light')
    await email.check()
    await account.choose('Alice')
    const aliceRestored = await theme.shows('Dark') && !await email.isChecked()
    await account.choose('Bob')
    return aliceRestored && await theme.shows('Light') && await email.isChecked()
  })
  return null
})
