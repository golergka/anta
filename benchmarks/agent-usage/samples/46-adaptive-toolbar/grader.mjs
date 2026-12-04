import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  waitForVisible,
  attachedAndPainted,
} from '../../runner/locators.mjs'
const button = (page, name) =>
  page.getByRole('button', { name, exact: true }).filter({ visible: true })
async function toolbar({ page, check, note, requireSource }) {
  const filter = button(page, 'Filter'),
    refresh = button(page, 'Refresh'),
    exportButton = button(page, 'Export')
  const updated = visibleText(page, 'Updated just now'),
    started = visibleText(page, 'Export started')
  await check('all actions are visible', async () =>
    (
      await Promise.all([filter, refresh, exportButton].map(attachedAndPainted))
    ).every(Boolean),
  )
  await check('refresh updates status', async () => {
    await refresh.click()
    await waitForVisible(updated)
    return await attachedAndPainted(updated)
  })
  await check('export updates status', async () => {
    await exportButton.click()
    await waitForVisible(started)
    return await attachedAndPainted(started)
  })
  await page.setViewportSize({ width: 280, height: 500 })
  await check('narrow toolbar fits viewport', async () =>
    page
      .locator('body')
      .evaluate(() => document.documentElement.scrollWidth <= 281),
  )
  const emptySpans = await page.locator('span:empty').count()
  await requireSource(
    `The toolbar contains ${emptySpans} empty span spacer elements.`,
    () => emptySpans === 0,
  )
  return true
}
await runGrader({
  behavior: toolbar,
  use: async ({ page, requireAnta }) =>
    (
      await Promise.all(
        ['Filter', 'Refresh', 'Export'].map((name) =>
          requireAnta(
            page.getByRole('button', { name, exact: true }),
            'a-button',
            `Anta ${name} button`,
          ),
        ),
      )
    ).every(Boolean),
})
