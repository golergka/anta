import { runGrader } from '../../runner/suite.mjs'
async function sample({ page, check }) {
  const email = page.getByRole('checkbox', { name: 'Email' }),
    sms = page.getByRole('checkbox', { name: 'SMS' })
  await check('Email starts checked', () => email.isChecked())
  await sms.focus()
  await page.keyboard.press('Space')
  await page.getByRole('button', { name: 'Submit' }).click()
  await check(
    'receipt contains repeated values',
    async () =>
      (await page
        .getByRole('status')
        .getByText('email', { exact: false })
        .isVisible()) &&
      (await page
        .getByRole('status')
        .getByText('sms', { exact: false })
        .isVisible()),
  )
  return null
}
await runGrader(sample)
