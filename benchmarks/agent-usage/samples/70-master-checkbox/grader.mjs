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
  const enabledRowsAre = async (expected) => {
    const deadline = Date.now() + 1200
    do {
      const states = await Promise.all([checked(email), checked(sms)])
      if (states.every((state) => state === expected)) return true
      await page.waitForTimeout(25)
    } while (Date.now() < deadline)
    return false
  }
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
      (await enabledRowsAre(true)) &&
      (await checked(pager)) &&
      (await pager.isDisabled())
    )
  })
  await check('clears enabled rows and keeps disabled row', async () => {
    await master.click()
    return (
      (await enabledRowsAre(false)) &&
      (await checked(pager)) &&
      (await pager.isDisabled())
    )
  })
}

async function use({ page, requireAnta }) {
  return (
    await Promise.all(
      names.map((name) =>
        requireAnta(control(page, name), 'a-checkbox', `Anta ${name} checkbox`),
      ),
    )
  ).every(Boolean)
}

await runGrader({ behavior, use })
