import { runGrader } from '../../runner/suite.mjs'
import { waitForContent } from '../../runner/locators.mjs'

async function behavior({ page, check, reload }) {
  const title = /^Shipping details$/i
  const disclosure = page
    .getByRole('button', { name: title })
    .or(page.locator('details > summary').filter({ hasText: title }))
    .filter({ visible: true })
  const action = page.getByRole('button', {
    name: 'Prepare label',
    exact: true,
  })
  const confirmation = page.getByText('Label ready for order 581', {
    exact: true,
  })
  const shipping = page.getByText('Ground shipping', { exact: true })
  const open = () =>
    shipping.evaluateAll((elements) =>
      elements.some((element) => {
        if (
          !element.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          })
        )
          return false
        for (
          let node = element;
          node;
          node =
            node.assignedSlot ?? node.parentElement ?? node.getRootNode().host
        ) {
          if (node.inert || node.matches('details:not([open])')) return false
        }
        return true
      }),
    )

  const waitForOpen = async (expected) => {
    for (let attempt = 0; attempt < 20; attempt++) {
      if ((await open()) === expected) return true
      await page.waitForTimeout(25)
    }
    return false
  }

  await waitForContent(disclosure)
  await check('Details start expanded', open)
  await check(
    'Keyboard preparation shows the label and keeps details expanded',
    async () => {
      await action.press('Enter')
      return (await confirmation.isVisible()) && (await open())
    },
  )

  await reload()
  await check('The disclosure heading closes and reopens details', async () => {
    await disclosure.click()
    const closed = await waitForOpen(false)
    await disclosure.click()
    return closed && (await waitForOpen(true))
  })

  await reload()
  await check(
    'Pointer preparation shows the label and keeps details collapsed',
    async () => {
      await disclosure.click()
      if (!(await waitForOpen(false))) return false
      await action.click()
      return (await confirmation.isVisible()) && !(await open())
    },
  )
  return null
}
await runGrader({
  behavior,
  use: async ({ page, requireAnta, requireUse }) => {
    const expander = page
      .locator('a-expander')
      .filter({ hasText: 'Shipping details' })
    const checks = await Promise.all([
      requireAnta(expander, 'a-expander', 'Anta Shipping details expander'),
      requireUse(
        'The Shipping details expander has no visible heading button.',
        () =>
          expander
            .getByRole('button', { name: 'Shipping details', exact: true })
            .isVisible(),
      ),
    ])
    return checks.every(Boolean)
  },
})
