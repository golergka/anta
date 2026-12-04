import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted, visibleText } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const save = page.getByRole('button', { name: /^Save(?: form)?$/i })
  const first = visibleText(page, 'Profile saved')
  const second = visibleText(page, 'Audit queued')
  const dismiss = page.getByRole('button', { name: /\b(?:dismiss|close)\b/i })
  const closeFor = (title) =>
    page
      .locator('body *')
      .filter({ has: title })
      .filter({ has: dismiss })
      .last()
      .getByRole('button', { name: /\b(?:dismiss|close)\b/i })
  const use = await requireAnta(
    page.locator('a-toaster'),
    'a-toaster',
    'Anta toaster for queued notifications',
  )

  await check('Save shows two notices', async () => {
    await save.click()
    await Promise.all([
      first.waitFor({ state: 'visible' }),
      second.waitFor({ state: 'visible' }),
    ])
    return (
      (await attachedAndPainted(first)) && (await attachedAndPainted(second))
    )
  })
  await check('The first notice dismisses independently', async () => {
    await closeFor(first).click()
    await first.waitFor({ state: 'hidden' })
    return attachedAndPainted(second)
  })
  await check('The second notice dismisses independently', async () => {
    await closeFor(second).click()
    await second.waitFor({ state: 'hidden' })
    return !(await attachedAndPainted(second))
  })
  return use
})
