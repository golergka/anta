import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const calendar = page.locator('a-calendar')
  const early = calendar.locator('[data-date="2026-06-14"]')
  const allowed = calendar.locator('[data-date="2026-06-18"]')
  await check('earlier day is disabled', async () => {
    const firstDay = calendar.locator('[data-part="day-cell"]:not([data-outside])').first()
    for (let attempts = 0; attempts < 24; attempts++) {
      const shown = (await firstDay.getAttribute('data-date'))?.slice(0, 7)
      if (shown === '2026-06') return early.isDisabled()
      if (!shown) return false
      await page.getByRole('button', { name: shown > '2026-06' ? 'Previous month' : 'Next month' }).click()
      await page.waitForFunction(previous => {
        const first = document.querySelector('a-calendar [data-part="day-cell"]:not([data-outside])')
        return first?.getAttribute('data-date')?.slice(0, 7) !== previous
      }, shown)
    }
    return false
  })
  await check('allowed day can be selected', async () => {
    await allowed.click()
    await page.waitForFunction(() => document.querySelector('output[aria-label="Selected day"]')?.textContent === '2026-06-18')
    return true
  })
  return isAnta(calendar, 'a-calendar')
})
