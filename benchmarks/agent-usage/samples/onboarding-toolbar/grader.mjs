import { navigate } from '../../runner/browser.mjs'
import { onboarding } from '../../runner/onboarding.mjs'

await onboarding(
  async ({ page, check, uses }) => {
    const action = page.getByRole('button', { name: /sign out/i })
    const migrated = await uses(
      ['a-button'],
      'Expected the Sign out action to use Anta.',
      action,
    )
    const identity = page.getByText('River Team', { exact: true }).first()
    const signedOut = page.getByText(/signed out|logged out/i).first()
    let identityAfterPointer = false
    const identityInitially = await identity.isVisible()
    await check('sign out action works', async () => {
      if (await signedOut.isVisible()) return false
      await action.click()
      await signedOut.waitFor()
      identityAfterPointer = await identity.isVisible()
      return true
    })
    // A working sign-out can persist across navigation. Test the shortcut in a fresh context.
    const alternate = await page.context().browser().newPage()
    let identityAfterShortcut = false
    try {
      await navigate(() =>
        alternate.goto(page.url(), { waitUntil: 'networkidle' }),
      )
      await check('existing shortcut works', async () => {
        const result = alternate.getByText(/signed out|logged out/i).first()
        if (await result.isVisible()) return false
        await alternate.keyboard.press('Alt+s')
        await result.waitFor()
        identityAfterShortcut = await alternate
          .getByText('River Team', { exact: true })
          .first()
          .isVisible()
        return true
      })
    } finally {
      await alternate.close()
    }
    await check(
      'account identity remains visible',
      () => identityInitially && identityAfterPointer && identityAfterShortcut,
    )
    return migrated
  },
  { production: 'vite' },
)
