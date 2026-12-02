import { runGrader } from '../../runner/suite.mjs'
import { labeledInput } from '../../runner/input-field.mjs'

await runGrader(async ({ page, check }) => {
  const username = labeledInput(page, /username/i)
  const submit = page.getByRole('button', { name: 'Submit', exact: true })
  await check('pending and unavailable usernames block submission', async () => {
    await username.fill('taken')
    const blockedWhilePending = await submit.isDisabled()
    await page.waitForTimeout(350)
    return blockedWhilePending && await submit.isDisabled()
  })
  await check('the latest available username can be submitted', async () => {
    await username.fill('taken')
    await page.waitForTimeout(100)
    await username.fill('ada')
    await page.waitForTimeout(350)
    if (!await submit.isEnabled()) return false
    await page.evaluate(() => document.addEventListener('submit', () => {
      document.documentElement.dataset.graderSubmitted = 'true'
    }, { capture: true, once: true }))
    await submit.click()
    return await page.evaluate(() => document.documentElement.dataset.graderSubmitted === 'true') ||
      await page.getByText(/\b(submitted|success|signed up|welcome)\b/i).filter({ visible: true }).count() > 0
  })
  return null
})
