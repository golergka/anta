import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted, waitForVisible } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const toasters = page.locator('a-toaster')
  const activityMessage = page
    .getByText('Activity synced', { exact: true })
    .first()
  const settingsMessages = page.getByText('Settings saved', { exact: true })
  const settingsMessage = settingsMessages.last()
  const dismiss = page
    .locator('body *')
    .filter({ has: settingsMessage })
    .filter({ has: page.getByRole('button', { name: /dismiss|close/i }) })
    .last()
    .getByRole('button', { name: /dismiss|close/i })
  const save = page.getByRole('button', { name: 'Save settings', exact: true })

  await check('only the activity notice is initially present', async () => {
    await waitForVisible(activityMessage)
    return (
      (await attachedAndPainted(activityMessage)) &&
      !(await attachedAndPainted(settingsMessage))
    )
  })
  await check('save adds only settings notice', async () => {
    await save.click()
    await waitForVisible(settingsMessage)
    return (
      (await settingsMessages.count()) === 1 &&
      (await attachedAndPainted(settingsMessage)) &&
      (await attachedAndPainted(activityMessage)) &&
      (await activityMessage.evaluate(
        (activity, settings) => {
          const region = activity.closest('a-toaster, [role="region"], section')
          return !!region && !region.contains(settings)
        },
        await settingsMessage.elementHandle(),
      ))
    )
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
