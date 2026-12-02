import { navigate } from '../../runner/browser.mjs'
import { onboarding } from '../../runner/onboarding.mjs'

await onboarding(async ({ page, check, uses }) => {
  const use = await uses(['a-button', 'a-progress'])
  const retry = page.getByRole('button', { name: /retry/i })
  const complete = page.getByText(/^upload complete$/i)
  await check('file and progress', async () => await page.getByText('report.csv').isVisible() &&
    await page.getByRole('progressbar').isVisible())
  await check('pointer retries upload', async () => {
    await retry.click()
    await complete.waitFor()
    return true
  })
  await navigate(() => page.reload())
  await check('keyboard retries upload', async () => {
    await retry.focus()
    await page.keyboard.press('Enter')
    await complete.waitFor()
    return true
  })
  return use
}, {})
