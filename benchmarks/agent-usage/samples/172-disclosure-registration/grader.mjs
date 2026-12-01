import { runGrader } from '../../runner/suite.mjs'
import { visibleText, waitForVisible } from '../../runner/locators.mjs'

await runGrader(async ({ page, check }) => {
  const billing = visibleText(page, 'How billing works')
  const exports = visibleText(page, 'How exports work')
  const billingAnswer = visibleText(page, 'How billing works answer')
  const exportsAnswer = visibleText(page, 'How exports work answer')
  const opened = await check('Enter and Space open each disclosure', async () => {
    await billing.focus({ timeout: 1500 })
    await page.keyboard.press('Enter')
    await exports.focus({ timeout: 1500 })
    await page.keyboard.press('Space')
    await waitForVisible(exportsAnswer)
    return await billingAnswer.isVisible() && await exportsAnswer.isVisible()
  })
  await check('Collapse all closes both', async () => {
    if (!opened) return false
    await page.getByRole('button', { name: 'Collapse all', exact: true }).click({ timeout: 1500 })
    for (const name of ['How billing works', 'How exports work']) {
      await page.getByRole('button', { name, exact: true, expanded: false }).waitFor({ timeout: 1500 })
    }
    return true
  })
  return null
})
