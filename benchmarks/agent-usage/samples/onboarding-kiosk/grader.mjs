import { onboarding } from '../../runner/onboarding.mjs'

await onboarding(
  async ({ page, check, uses, transferredBytes, diagnostics }) => {
    const first = page.getByText(/\b101\b/).first()
    const second = page.getByText(/\b102\b/).first()
    await check(
      'both orders initially visible',
      async () => (await first.isVisible()) && (await second.isVisible()),
    )
    await check('pending filter hides shipped order', async () => {
      await page.getByRole('button', { name: /pending/i }).click()
      await second.waitFor({ state: 'hidden' })
      return await first.isVisible()
    })
    await check('clearing filter restores shipped order', async () => {
      await page.getByRole('button', { name: /clear/i }).click()
      await second.waitFor()
      return await first.isVisible()
    })
    diagnostics.coldVisitBytes = await transferredBytes()
    await check(
      'cold visit transfers at most 140 KiB',
      () => diagnostics.coldVisitBytes <= 140 * 1024,
    )
    return uses(['a-button', 'a-select', 'a-menu'])
  },
  { production: 'vite' },
)
