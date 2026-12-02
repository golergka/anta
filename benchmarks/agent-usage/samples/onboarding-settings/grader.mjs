import { onboarding } from '../../runner/onboarding.mjs'

await onboarding(
  async ({ page, origin, check, uses }) => {
    await check('styled settings before JavaScript', async () => {
      const context = await page
        .context()
        .browser()
        .newContext({ javaScriptEnabled: false })
      try {
        const initial = await context.newPage()
        await initial.goto(origin)
        const hasStyles = await initial.evaluate(() =>
          Array.from(document.styleSheets).some((sheet) => {
            try {
              return sheet.cssRules.length > 0
            } catch {
              return false
            }
          }),
        )
        return (
          hasStyles &&
          (await initial
            .getByRole('heading', { name: /notification settings/i })
            .isVisible()) &&
          (await initial.getByRole('textbox', { name: /email/i }).isVisible())
        )
      } finally {
        await context.close()
      }
    })
    await check('editing and saving email after hydration', async () => {
      await page
        .getByRole('textbox', { name: /email/i })
        .fill('new@example.com')
      await page.getByRole('button', { name: /save/i }).click()
      await page
        .getByText(/saved.*new@example\.com/i)
        .first()
        .waitFor()
      return true
    })
    return uses(['a-button', 'a-input'])
  },
  { production: 'next' },
)
