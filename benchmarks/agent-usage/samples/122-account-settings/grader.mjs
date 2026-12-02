import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check }) => {
  const account = page.getByRole('combobox', { name: 'Account', exact: true })
  const theme = page.getByRole('combobox', { name: 'Theme', exact: true })
  const email = page.getByRole('checkbox', {
    name: 'Email notifications',
    exact: true,
  })
  await check('Alice settings can change', async () => {
    await theme.selectOption({ label: 'Dark' })
    await email.uncheck()
    return (
      (await theme.locator('option:checked').textContent()) === 'Dark' &&
      !(await email.isChecked())
    )
  })
  await check('both accounts keep separate settings', async () => {
    await account.selectOption({ label: 'Bob' })
    await theme.selectOption({ label: 'Light' })
    await email.check()
    await account.selectOption({ label: 'Alice' })
    const aliceRestored =
      (await theme.locator('option:checked').textContent()) === 'Dark' &&
      !(await email.isChecked())
    await account.selectOption({ label: 'Bob' })
    return (
      aliceRestored &&
      (await theme.locator('option:checked').textContent()) === 'Light' &&
      (await email.isChecked())
    )
  })
  return null
})
