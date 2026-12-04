import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, requireUse, requireAnta }) => {
  const card = page.locator('a-card').filter({ hasText: 'API health' })
  const title = card.locator('a-card-title')
  const header = card.locator('a-card-header')
  const action = page.getByRole('button', { name: 'View report' })
  const checks = await Promise.all([
    requireAnta(card, 'a-card', 'Anta API health card'),
    requireUse(
      'The card title region must contain API health and Last 24 hours.',
      async () =>
        (await title
          .filter({ hasText: 'API health' })
          .filter({ hasText: 'Last 24 hours' })
          .count()) === 1,
    ),
    requireUse(
      'The card header must contain one View report button.',
      async () =>
        (await header.getByRole('button', { name: 'View report' }).count()) ===
        1,
    ),
  ])
  const use = checks.every(Boolean)
  await check('report opens', async () => {
    await action.click()
    return page.getByText('Report opened', { exact: true }).isVisible()
  })
  await check('header fits at narrow width', async () => {
    await page.setViewportSize({ width: 320, height: 600 })
    const box = await action.boundingBox()
    return box !== null && box.x >= 0 && box.x + box.width <= 320
  })
  return use
})
