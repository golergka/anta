import { runGrader } from '../../runner/suite.mjs'
import { visibleText, waitForVisible } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, note }) => {
  const billing = visibleText(page, 'How billing works')
  const exports = visibleText(page, 'How exports work')
  const billingAnswer = visibleText(page, 'How billing works answer')
  const exportsAnswer = visibleText(page, 'How exports work answer')
  const billingAnswerNode = page.getByText('How billing works answer', { exact: true })
  const exportsAnswerNode = page.getByText('How exports work answer', { exact: true })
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
    const expandedValue = async locator => locator.evaluate(el => {
      for (let node = el; node; node = node.parentElement) {
        if (node.hasAttribute('aria-expanded')) return node.getAttribute('aria-expanded')
      }
      return null
    })
    note('collapsedStates', await billing.evaluate(el => ({ html: el.parentElement?.outerHTML?.slice(0, 500), parent: el.parentElement?.getAttribute('aria-expanded') })))
    return await expandedValue(billing) === 'false' && await expandedValue(exports) === 'false'
  })
  return null
})
