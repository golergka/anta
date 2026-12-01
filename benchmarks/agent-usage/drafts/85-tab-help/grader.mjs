import { runGrader } from '../../runner/suite.mjs'
import { visibleText, attachedAndPainted } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const tabs = page.locator('a-tabs')
  const recent = page.getByRole('tab', { name: 'Recent' })
  const starred = page.getByRole('tab', { name: 'Starred' })
  const help = visibleText(page, 'Newest items first')
  await check('tab help appears on hover', async () => {
    await recent.hover()
    await page.waitForTimeout(650)
    const antaHelp = await page.locator('a-tooltip').evaluateAll(nodes => nodes.some(node =>
      node.textContent?.trim() === 'Newest items first' &&
      node.shadowRoot?.querySelector('[part="container"]')?.matches(':popover-open')))
    return antaHelp || await attachedAndPainted(help)
  })
  await check('starred tab remains selectable', async () => {
    await starred.click()
    return page.getByText('Starred files', { exact: true }).isVisible()
  })
  await check('recent tab remains selectable', async () => {
    await recent.click()
    return page.getByText('Recent files', { exact: true }).isVisible()
  })
  return isAnta(tabs, 'a-tabs')
})
