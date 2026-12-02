import { runGrader } from '../../runner/suite.mjs'

async function sample({ page, check }) {
  const master = page.getByRole('checkbox', { name: 'Select all enabled', exact: true })
  const email = page.getByRole('checkbox', { name: 'Email', exact: true })
  const sms = page.getByRole('checkbox', { name: 'SMS', exact: true })
  const pager = page.getByRole('checkbox', { name: 'Pager', exact: true })
  await check('mixed initial state', async () => await master.evaluate(el => el.indeterminate || el.getAttribute('aria-checked') === 'mixed')
    && await email.isChecked() && !await sms.isChecked() && await pager.isChecked() && await pager.isDisabled())
  await check('selects enabled rows only', async () => {
    await master.click()
    return await email.isChecked() && await sms.isChecked() && await pager.isChecked() && await pager.isDisabled()
  })
  await check('clears enabled rows and keeps disabled row', async () => {
    await master.click()
    return !await email.isChecked() && !await sms.isChecked() && await pager.isChecked() && await pager.isDisabled()
  })
  return null
}
await runGrader(sample)
