import { runGrader } from '../../runner/suite.mjs'
async function sample({ page, check }) {
  const master = page.getByRole('checkbox', { name: 'Select all enabled' }),
    email = page.getByRole('checkbox', { name: 'Email' }),
    sms = page.getByRole('checkbox', { name: 'SMS' }),
    pager = page.getByRole('checkbox', { name: 'Pager' })
  await check(
    'mixed initial state',
    async () =>
      (await master.evaluate(
        (el) => el.indeterminate || el.getAttribute('aria-checked') === 'mixed',
      )) &&
      (await email.isChecked()) &&
      !(await sms.isChecked()) &&
      (await pager.isChecked()) &&
      (await pager.isDisabled()),
  )
  await master.click()
  await check(
    'selects enabled rows only',
    async () =>
      (await email.isChecked()) &&
      (await sms.isChecked()) &&
      (await pager.isChecked()),
  )
  await master.click()
  await check(
    'clears enabled rows and keeps disabled row',
    async () =>
      !(await email.isChecked()) &&
      !(await sms.isChecked()) &&
      (await pager.isChecked()),
  )
  return null
}
await runGrader(sample)
