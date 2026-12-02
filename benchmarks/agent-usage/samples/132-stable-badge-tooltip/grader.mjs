import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted, visibleText, waitForVisible } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, reload }) => {
  const badge = visibleText(page, 'Synced')
  const help = visibleText(page, 'Synced from main branch')
  const anchor = page.getByRole('button', { name: /^Synced$/i })
    .or(page.locator('[tabindex], a[href]').filter({ hasText: /^Synced$/i })).filter({ visible: true }).first()
  await check('Focus reveals the explanation and keeps the status recognizable', async () => {
    if (await attachedAndPainted(help)) return false
    await anchor.focus()
    await waitForVisible(help)
    if (!await attachedAndPainted(help) || !await attachedAndPainted(badge)) return false
    await anchor.evaluate(element => element.blur())
    await help.waitFor({ state: 'hidden' })
    return attachedAndPainted(badge)
  })
  await reload()
  await check('Hover reveals the explanation and keeps the status recognizable', async () => {
    if (await attachedAndPainted(help)) return false
    await badge.hover()
    await waitForVisible(help)
    if (!await attachedAndPainted(help) || !await attachedAndPainted(badge)) return false
    await page.mouse.move(0, 0)
    await help.waitFor({ state: 'hidden' })
    return attachedAndPainted(badge)
  })
  return null
})
