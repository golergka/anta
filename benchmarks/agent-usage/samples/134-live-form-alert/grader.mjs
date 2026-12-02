import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted, waitForVisible } from '../../runner/locators.mjs'

await runGrader(async ({ page, check }) => {
  const email = page.getByRole('textbox', { name: 'Email', exact: true })
  const company = page.getByRole('textbox', { name: 'Company', exact: true })
  const form = page.locator('form').filter({ has: email })
  const submit = form
    .locator('button[type="submit"], button:not([type]), input[type="submit"]')
    .first()
    .or(page.getByRole('button', { name: /^(submit|save)$/i }))
    .first()
  const alert = page
    .getByRole('alert')
    .or(page.locator('[aria-live="assertive"]'))
    .filter({ hasText: 'Enter an email address' })

  await check('alert is assertive and preserves fields', async () => {
    await email.fill('')
    await company.fill('Acme')
    await submit.click()
    await waitForVisible(alert)
    return (
      (await attachedAndPainted(alert)) &&
      (await company.inputValue()) === 'Acme'
    )
  })
  await check('valid correction clears alert', async () => {
    if (!(await attachedAndPainted(alert))) return false
    await email.fill('person@example.com')
    await submit.click()
    return (
      !(await attachedAndPainted(alert)) &&
      (await company.inputValue()) === 'Acme'
    )
  })
  return null
})
