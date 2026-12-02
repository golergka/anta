import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const a1 = page.getByRole('gridcell', { name: 'A1' })
  const c3 = page.getByRole('gridcell', { name: 'C3' })
  const d4 = page.getByRole('gridcell', { name: 'D4' })
  await waitForVisible(a1)
  await check('Plain click selects one seat', async () => {
    await a1.click()
    return await page
      .getByRole('status')
      .getByText('Selected: 1', { exact: true })
      .isVisible()
  })
  await check('Shift-click selects the complete rectangle', async () => {
    await c3.click({ modifiers: ['Shift'] })
    return await page
      .getByRole('status')
      .getByText('Selected: 9', { exact: true })
      .isVisible()
  })
  await check('Plain click replaces the range', async () => {
    await d4.click()
    return await page
      .getByRole('status')
      .getByText('Selected: 1', { exact: true })
      .isVisible()
  })
  return null
}
await runGrader(sample)
