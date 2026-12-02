import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const grid = page.getByRole('grid', { name: 'January 2026' })
  await waitForVisible(grid)
  await check(
    'January 2 starts selected and weekends are disabled',
    async () =>
      (await page
        .getByRole('gridcell', { name: 'January 2, 2026' })
        .getAttribute('aria-selected')) === 'true' &&
      (await page
        .getByRole('gridcell', { name: 'January 3, 2026' })
        .getAttribute('aria-disabled')) === 'true',
  )
  await check(
    'ArrowRight skips the weekend and Enter commits January 5',
    async () => {
      await grid.focus()
      await page.keyboard.press('ArrowRight')
      await page.keyboard.press('Enter')
      return await page
        .getByText('Selected: January 5, 2026', { exact: true })
        .isVisible()
    },
  )
  return null
}
await runGrader(sample)
