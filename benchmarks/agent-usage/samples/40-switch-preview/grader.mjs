import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const name = { name: 'Email alerts', exact: true }
  const control = page
    .getByRole('switch', name)
    .or(page.getByRole('checkbox', name))
  const isChecked = (expected) =>
    control.evaluate(
      (element, checked) =>
        typeof element.checked === 'boolean'
          ? element.checked === checked
          : element.getAttribute('aria-checked') === String(checked),
      expected,
    )
  const showsAlerts = async (enabled) => {
    const state = enabled ? 'enabled|on' : 'disabled|off'
    const pattern = new RegExp(
      `^(?:(?:Alert preview:|Email alerts(?: are|:))\\s*)?(?:${state})[.!]?$`,
      'i',
    )
    const preview = page.getByText(pattern).filter({ visible: true }).first()
    await waitForVisible(preview)
    return (await preview.isVisible()) && (await isChecked(enabled))
  }

  await check('starts disabled', () => showsAlerts(false))
  await check('enabling updates preview', async () => {
    await control.click()
    return showsAlerts(true)
  })
  await check('disabling updates preview', async () => {
    if (!(await isChecked(true))) return false
    await control.click()
    return showsAlerts(false)
  })
  const host = page
    .locator('a-switch')
    .and(control)
    .or(page.locator('a-switch').filter({ has: control }))
  return requireAnta(host, 'a-switch', 'Anta switch for switch preview')
})
