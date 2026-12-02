import { runGrader } from '../../runner/suite.mjs'
import { visibleText, attachedAndPainted } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const tabs = page.locator('a-tabs')
  const recent = page.getByRole('tab', { name: 'Recent' })
  const starred = page.getByRole('tab', {
    name: /^Starred files and shared documents/,
  })
  const help = visibleText(page, 'Newest items first')
  await check('recent label fits', async () =>
    recent.evaluate((node) => {
      const label = node.querySelector('a-tab-label') ?? node
      return label.scrollWidth <= label.clientWidth + 1
    }),
  )
  await check('tab help appears on hover', async () => {
    await recent.hover()
    await page.waitForTimeout(1300)
    const antaHelp = await page
      .locator('a-tooltip')
      .evaluateAll((nodes) =>
        nodes.some(
          (node) =>
            node.textContent?.trim() === 'Newest items first' &&
            node.shadowRoot
              ?.querySelector('[part="container"]')
              ?.matches(':popover-open'),
        ),
      )
    const nativeHelp = await recent.evaluate(
      (node) =>
        node.getAttribute('title') === 'Newest items first' ||
        Array.from(node.querySelectorAll('[title]')).some(
          (child) =>
            child.getAttribute('title') === 'Newest items first' &&
            child.getBoundingClientRect().width > 0,
        ),
    )
    return antaHelp || nativeHelp || (await attachedAndPainted(help))
  })
  await check('starred tab remains selectable', async () => {
    await starred.click()
    return page.getByText('Starred files', { exact: true }).isVisible()
  })
  await check('recent tab remains selectable', async () => {
    await recent.click()
    return page.getByText('Recent files', { exact: true }).isVisible()
  })
  return requireAnta(tabs, 'a-tabs', 'Anta tabs for tab help precedent')
})
