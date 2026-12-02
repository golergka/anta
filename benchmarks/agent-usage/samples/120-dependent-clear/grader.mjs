import { runGrader } from '../../runner/suite.mjs'
import { visibleText, waitForVisible } from '../../runner/locators.mjs'

await runGrader(async ({ page, check }) => {
  const country = page.getByRole('combobox', { name: 'Country', exact: true })
  const state = page.getByRole('combobox', { name: 'State', exact: true })
  await check('switching to Canada clears California', async () => {
    const initialState = await state.locator('option:checked').textContent()
    await country.selectOption({ label: 'Canada' })
    return (
      initialState === 'California' &&
      (await state.inputValue()) === '' &&
      (await state
        .getByRole('option', { name: 'California', exact: true })
        .count()) === 0
    )
  })
  await check('Ontario updates the summary', async () => {
    await state.selectOption({ label: 'Ontario' })
    const summary = visibleText(page, 'Canada / Ontario')
    await waitForVisible(summary)
    return await summary.isVisible()
  })
  return null
})
