import { navigate } from '../../runner/browser.mjs'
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
        await navigate(() => initial.goto(origin))
        const hasStyles = await initial.evaluate(() =>
          Array.from(document.styleSheets).some((sheet) => {
            try {
              return sheet.cssRules.length > 0
            } catch (error) {
              if (error.name === 'SecurityError') return false
              throw error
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
      const email = page.getByRole('textbox', { name: /email/i })
      const receipt = page
        .getByText(/\b(?:saved|updated|changes applied)\b/i)
        .filter({ visible: true })
      const originalReceipts = new Set(await receipt.allTextContents())
      const value = 'new@example.com'
      await email.fill(value)
      await page.getByRole('button', { name: /save/i }).click()
      for (let attempt = 0; attempt < 25; attempt++) {
        const fresh = (await receipt.allTextContents()).filter(
          (text) => !originalReceipts.has(text),
        )
        if (fresh.some((text) => text.includes(value))) return true
        if (fresh.length && (await email.inputValue()) === value) return true
        await new Promise((resolve) => setTimeout(resolve, 50))
      }
      await navigate(() => page.reload({ waitUntil: 'networkidle' }))
      return (await email.inputValue()) === value
    })
    return uses(
      ['a-button', 'a-input'],
      'Expected at least one registered Anta control in settings.',
    )
  },
  { production: 'next' },
)
