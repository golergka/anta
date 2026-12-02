import { runGrader } from '../../runner/suite.mjs'
import { labeledInput } from '../../runner/input-field.mjs'

await runGrader(async ({ page, check }) => {
  const username = labeledInput(page, /username/i)
  const submit = page.getByRole('button', { name: 'Submit', exact: true })
  await check(
    'pending and unavailable usernames block submission',
    async () => {
      await username.fill('taken')
      const blockedWhilePending = await submit.isDisabled()
      await page.waitForTimeout(350)
      return blockedWhilePending && (await submit.isDisabled())
    },
  )
  await check('the latest available username enables Submit', async () => {
    await username.fill('ada')
    await page.waitForTimeout(350)
    return await submit.isEnabled()
  })
  return null
})
