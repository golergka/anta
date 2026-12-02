import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const action = page
    .getByRole('button', { name: /forgot password/i })
    .or(page.getByRole('link', { name: /forgot password/i }))
    .filter({ visible: true })
  const email = page.locator('a-input').filter({ visible: true })
  const use =
    (await isAnta(email, 'a-input')) &&
    ((await isAnta(action, 'a-button')) ||
      ((await action.count()) === 1 &&
        (await action.evaluate((element) =>
          element.matches('a[data-anta][href]'),
        ))))
  await page.evaluate(() => {
    sessionStorage.removeItem('form-interaction')
    for (const type of ['invalid', 'submit']) {
      document.addEventListener(
        type,
        () => sessionStorage.setItem('form-interaction', type),
        true,
      )
    }
  })
  const focusable = await check(
    'Password recovery action can receive keyboard focus',
    async () => {
      await action.focus()
      return action.evaluate(
        (element) => element.getRootNode().activeElement === element,
      )
    },
  )
  if (focusable) await page.keyboard.press('Enter')
  await check('Enter goes to the password reset page', () =>
    page
      .waitForURL((url) => url.pathname === '/reset', {
        timeout: 3000,
        waitUntil: 'commit',
      })
      .then(
        () => true,
        (error) => {
          if (error.name === 'TimeoutError') return false
          throw error
        },
      ),
  )
  await check('Password recovery does not validate or submit the form', () =>
    page.evaluate(() => sessionStorage.getItem('form-interaction') === null),
  )
  return use
})
