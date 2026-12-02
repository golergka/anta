import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const checkbox = page.getByRole('checkbox', {
    name: 'Notifications',
    exact: true,
  })
  const isChecked = (expected) =>
    checkbox.evaluate(
      (element, checked) =>
        typeof element.checked === 'boolean'
          ? element.checked === checked
          : element.getAttribute('aria-checked') === String(checked),
      expected,
    )
  const showsStatus = async (enabled) => {
    const state = enabled ? 'enabled|on' : 'disabled|off'
    const pattern = new RegExp(
      `^(?:(?:Notifications(?: are|:)|Notification status:)\\s*)?(?:${state})[.!]?$`,
      'i',
    )
    const status = page.getByText(pattern).filter({ visible: true }).first()
    await waitForVisible(status)
    return (await status.isVisible()) && (await isChecked(enabled))
  }

  await check('starts enabled', () => showsStatus(true))
  await check('toggle updates preview', async () => {
    await checkbox.click()
    return showsStatus(false)
  })
  await check('reset restores the enabled state', async () => {
    if (!(await isChecked(false))) return false
    await page.getByRole('button', { name: 'Reset', exact: true }).click()
    return showsStatus(true)
  })
  const host = page
    .locator('a-checkbox')
    .and(checkbox)
    .or(page.locator('a-checkbox').filter({ has: checkbox }))
  return requireAnta(
    host,
    'a-checkbox',
    'Anta checkbox for checkbox reset preview',
  )
})
