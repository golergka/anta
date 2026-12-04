import { runGrader } from '../../runner/suite.mjs'

async function behavior({ page, check }) {
  const refresh = page.getByRole('button', { name: /^Refresh$/i })
  const timestamp = page
    .getByText(/^Last refreshed\b/i)
    .filter({ visible: true })
    .first()
  const readTimestamp = (element) => {
    const label = /^\s*Last refreshed\s*[:—-]?\s*/i
    const value = element.innerText.replace(label, '').trim()
    return value || element.parentElement.innerText.replace(label, '').trim()
  }

  await check('The history scrolls independently of Refresh', async () => {
    const elements = page.locator('body *')
    const index = await elements.evaluateAll((nodes) =>
      nodes.findIndex((node) => {
        const overflow = getComputedStyle(node).overflowY
        return (
          /^(auto|scroll)$/.test(overflow) &&
          node.clientHeight > 0 &&
          node.scrollHeight > node.clientHeight + 1
        )
      }),
    )
    if (index === -1) return false
    const history = elements.nth(index)
    const end = await history.evaluate((node) => {
      node.scrollTop = node.scrollHeight
      return node.scrollTop
    })
    if (end <= 0) return false
    await refresh.click({ trial: true })
    return (await history.evaluate((node) => node.scrollTop)) >= end - 1
  })
  await check('Refresh changes the visible timestamp', async () => {
    const before = await timestamp.evaluate(readTimestamp)
    await refresh.click()
    const deadline = Date.now() + 1800
    do {
      const value = await timestamp.evaluate(readTimestamp)
      if (value && value !== before) return true
      await page.waitForTimeout(50)
    } while (Date.now() < deadline)
    return false
  })
  return null
}
await runGrader({
  behavior,
  use: async ({ page, requireAnta }) =>
    requireAnta(
      page.locator('a-card').filter({ hasText: 'Service health' }),
      'a-card',
      'Anta Service health card',
    ),
})
