import { TimeoutError } from '../../runner/browser.mjs'
import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta, requireUse, requireAnta }) => {
  const action = page
    .getByRole('button', { name: /forgot password/i })
    .or(page.getByRole('link', { name: /forgot password/i }))
    .filter({ visible: true })
  const email = page.locator('a-input').filter({ visible: true })
  const emailUse = await requireAnta(email, 'a-input', 'Anta email input')
  const actionCount = await action.count()
  const actionUse =
    (await isAnta(action, 'a-button')) ||
    (actionCount === 1 &&
      (await action.evaluate((element) =>
        element.matches('a[data-anta][href]'),
      )))
  const found =
    actionCount === 1
      ? await action.evaluate(
          (element) =>
            `<${element.localName}>${element.hasAttribute('href') ? ' with href' : ' without href'}`,
        )
      : `${actionCount} matching controls`
  if (!actionUse) {
    if (actionCount === 1 && found.startsWith('<a-button>'))
      await requireAnta(action, 'a-button', 'Anta Forgot password button')
    else
      await requireUse(
        `Forgot password must be an Anta Button or an Anta-styled link with an href; found ${found}.`,
        () => false,
      )
  }
  const use = emailUse && actionUse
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
  await check('Enter goes to the password reset page', async () => {
    if (!focusable) return false
    await page.keyboard.press('Enter')
    return page
      .waitForURL((url) => url.pathname === '/reset', {
        timeout: 3000,
        waitUntil: 'domcontentloaded',
      })
      .then(
        () => true,
        (error) => {
          if (error instanceof TimeoutError) return false
          throw error
        },
      )
  })
  await check('Password recovery does not validate or submit the form', () =>
    page.evaluate(() => sessionStorage.getItem('form-interaction') === null),
  )
  return use
})
