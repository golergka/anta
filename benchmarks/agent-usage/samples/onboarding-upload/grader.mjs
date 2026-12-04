import { navigate } from '../../runner/browser.mjs'
import { onboarding } from '../../runner/onboarding.mjs'

await onboarding(async ({ page, check, uses }) => {
  const retry = page.getByRole('button', { name: /retry/i })
  const use = await uses(
    ['a-button'],
    'Expected Retry to use a registered Anta control.',
    retry,
  )
  const complete = page
    .getByText(
      /^(?:upload (?:is )?complet(?:e|ed)|complet(?:e|ed)|upload(?:ed)? successfully|uploaded|report\.csv (?:was )?uploaded)[.!]?$/i,
    )
    .first()
  const failed = page
    .getByText(/\b(?:failed|could not upload|couldn't upload|unsuccessful)\b/i)
    .filter({ visible: true })
  const progress = page
    .getByRole('progressbar')
    .or(page.getByText(/^\s*\d{1,3}\s*%(?:\s+(?:uploaded|complete))?\s*$/i))
  await check(
    'file and progress',
    async () =>
      (await page
        .getByText('report.csv', { exact: true })
        .first()
        .isVisible()) && (await progress.filter({ visible: true }).count()) > 0,
  )
  await check(
    'initial upload failed',
    async () => (await failed.count()) > 0 && !(await complete.isVisible()),
  )
  await check('pointer retries upload', async () => {
    if (await complete.isVisible()) return false
    await retry.click()
    await complete.waitFor()
    return true
  })
  await navigate(() => page.reload())
  await check('keyboard retries upload', async () => {
    if (await complete.isVisible()) return false
    await retry.focus()
    await page.keyboard.press('Enter')
    await complete.waitFor()
    return true
  })
  return use
}, {})
