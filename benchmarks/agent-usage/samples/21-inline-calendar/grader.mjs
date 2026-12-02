import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const calendar = page.locator('a-calendar').filter({ visible: true })
  const preview = page.locator('output')
  await check(
    'initial draft',
    async () => (await preview.textContent()) === '2026-06-10',
  )
  await check('picking a date updates the draft', async () => {
    await calendar.locator('[data-date="2026-06-18"]').click()
    await page.waitForTimeout(100)
    return (await preview.textContent()) === '2026-06-18'
  })
  await check(
    'picked date stays selected',
    async () =>
      (await calendar
        .locator('[data-date="2026-06-18"]')
        .getAttribute('aria-pressed')) === 'true',
  )
  return requireAnta(
    calendar,
    'a-calendar',
    'Anta calendar for inline calendar',
  )
})
