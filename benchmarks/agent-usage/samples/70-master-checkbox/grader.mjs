import { runGrader } from '../../runner/suite.mjs'

const names = ['Select all enabled', 'Email', 'SMS', 'Pager']
const control = (page, name) =>
  page.getByRole('checkbox', { name, exact: true })
const checked = (locator) =>
  locator.evaluate((element) =>
    typeof element.checked === 'boolean'
      ? element.checked
      : element.getAttribute('aria-checked') === 'true',
  )

async function behavior({ page, check }) {
  const [master, email, sms, pager] = names.map((name) => control(page, name))
  await check(
    'mixed initial state',
    async () =>
      (await master.evaluate(
        (element) =>
          element.indeterminate ||
          element.getAttribute('aria-checked') === 'mixed',
      )) &&
      (await checked(email)) &&
      !(await checked(sms)) &&
      (await checked(pager)) &&
      (await pager.isDisabled()),
  )
  await check('selects enabled rows only', async () => {
    await master.click()
    return (
      (await checked(email)) &&
      (await checked(sms)) &&
      (await checked(pager)) &&
      (await pager.isDisabled())
    )
  })
  await check('clears enabled rows and keeps disabled row', async () => {
    await master.click()
    return (
      !(await checked(email)) &&
      !(await checked(sms)) &&
      (await checked(pager)) &&
      (await pager.isDisabled())
    )
  })
}

async function use({ page, isAnta }) {
  return (
    await Promise.all(
      names.map((name) => isAnta(control(page, name), 'a-checkbox')),
    )
  ).every(Boolean)
}

await runGrader({ behavior, use })
