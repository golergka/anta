import { onboarding } from '../../runner/onboarding.mjs'

await onboarding(
  async ({ page, check, uses }) => {
    await check('account identity remains visible', () =>
      page.getByText('River Team').isVisible(),
    )
    await check('sign out action works', async () => {
      await page.getByRole('button', { name: /sign out/i }).click()
      await page
        .getByText(/signed out/i)
        .first()
        .waitFor()
      return true
    })
    await page.reload({ waitUntil: 'networkidle' })
    await check('existing shortcut works', async () => {
      await page.keyboard.press('Alt+s')
      await page
        .getByText(/signed out/i)
        .first()
        .waitFor()
      return true
    })
    return uses(['a-button'])
  },
  { production: 'vite' },
)
