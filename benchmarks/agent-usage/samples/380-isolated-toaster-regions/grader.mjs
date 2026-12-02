import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted, waitForVisible } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const toasters = page.locator('a-toaster')
  const activity = toasters.filter({ hasText: 'Activity synced' })
  const settings = toasters.filter({ hasText: 'Settings saved' })
  const activityMessage = activity.getByText('Activity synced', { exact: true })
  const settingsMessage = settings.getByText('Settings saved', { exact: true })
  const dismiss = settings.getByRole('button', { name: /dismiss|close/i })
  const save = page.getByRole('button', { name: 'Save settings', exact: true })
  await waitForVisible(activityMessage)

  await check('only the activity notice is initially present', async () =>
    await attachedAndPainted(activityMessage) && !await attachedAndPainted(settingsMessage))
  await check('save adds only settings notice', async () => {
    await save.click()
    await waitForVisible(settingsMessage)
    return await attachedAndPainted(settingsMessage)
      && await attachedAndPainted(activityMessage)
      && await activity.getByText('Settings saved', { exact: true }).count() === 0
  })
  await check('settings dismissal preserves activity', async () => {
    await dismiss.click()
    await settingsMessage.waitFor({ state: 'hidden' })
    return await attachedAndPainted(activityMessage)
  })
  const checks = await Promise.all([
    requireAnta(toasters.first(), 'a-toaster', 'first Anta toaster'),
    requireAnta(toasters.nth(1), 'a-toaster', 'second Anta toaster'),
  ])
  return checks.every(Boolean)
})
