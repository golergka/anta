import { runGrader } from '../../runner/suite.mjs'
import {
  attachedAndPainted,
  visibleText,
  waitForVisible,
} from '../../runner/locators.mjs'

await runGrader(async ({ page, check }) => {
  const reference = 'build-2026.01.15'
  const button = page.getByRole('button', {
    name: /^copy (?:build )?reference\b/i,
  })
  const status = page
    .getByRole('status')
    .or(page.locator('[aria-live="polite"]'))
    .filter({ hasText: 'Copied build reference' })
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  async function copyReference() {
    await page.evaluate(() => navigator.clipboard.writeText(''))
    await button.click()
    return page.evaluate(async (value) => {
      const deadline = performance.now() + 1200
      do {
        if ((await navigator.clipboard.readText()) === value) return true
        await new Promise((resolve) => setTimeout(resolve, 30))
      } while (performance.now() < deadline)
      return false
    }, reference)
  }

  await check('Copy puts the exact reference on the clipboard', copyReference)
  await check('Copy shows an accessible repeatable status', async () => {
    await waitForVisible(status)
    return (
      (await attachedAndPainted(status)) &&
      (await attachedAndPainted(visibleText(page, reference)))
    )
  })
  await check('The second copy keeps the reference and status', async () => {
    return (
      (await copyReference()) &&
      (await attachedAndPainted(status)) &&
      (await attachedAndPainted(visibleText(page, reference)))
    )
  })
  return null
})
